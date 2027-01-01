import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:medikto/core/constants/api_urls.dart';
import 'package:medikto/core/constants/app_themes.dart';
import 'package:medikto/core/localization/locale_provider.dart';
import 'package:medikto/core/network/dio_client.dart';
import 'package:medikto/core/network/toast_utils.dart';
import 'package:medikto/core/security/app_lock_manager.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';

enum _PdfDateRange { last7, last30, last90, allTime, custom }

/// Theme-aware bottom sheet for configuring filters and PIN-verified sharing
/// of the All-in-One Medikto Health Summary PDF (Medications, Dose Verification,
/// optional Selfie Proof Thumbnails, Vitals, and Reports & Prescriptions).
class FullHealthPdfSheet extends StatefulWidget {
  final Rect? shareOrigin;

  const FullHealthPdfSheet({super.key, this.shareOrigin});

  static Future<void> show(BuildContext context, {Rect? shareOrigin}) {
    return showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => FullHealthPdfSheet(shareOrigin: shareOrigin),
    );
  }

  @override
  State<FullHealthPdfSheet> createState() => _FullHealthPdfSheetState();
}

class _FullHealthPdfSheetState extends State<FullHealthPdfSheet> {
  _PdfDateRange _selectedRange = _PdfDateRange.last30;
  DateTimeRange? _customRange;

  bool _includeMedications = true;
  bool _includeVerification = true;
  bool _includeSelfieThumbnails = false;
  bool _includeVitals = true;
  bool _includeReports = true;
  bool _isSharing = false;

  bool get _hasAnySection =>
      _includeMedications ||
      _includeVerification ||
      _includeVitals ||
      _includeReports;

  Map<String, dynamic> _buildQueryParams() {
    final fmt = DateFormat('yyyy-MM-dd');
    final now = DateTime.now();
    String? from;
    String? to;

    switch (_selectedRange) {
      case _PdfDateRange.last7:
        from = fmt.format(now.subtract(const Duration(days: 7)));
        to = fmt.format(now);
        break;
      case _PdfDateRange.last30:
        from = fmt.format(now.subtract(const Duration(days: 30)));
        to = fmt.format(now);
        break;
      case _PdfDateRange.last90:
        from = fmt.format(now.subtract(const Duration(days: 90)));
        to = fmt.format(now);
        break;
      case _PdfDateRange.custom:
        if (_customRange != null) {
          from = fmt.format(_customRange!.start);
          to = fmt.format(_customRange!.end);
        }
        break;
      case _PdfDateRange.allTime:
        break;
    }

    return {
      'from': ?from,
      'to': ?to,
      'includeMedications': _includeMedications.toString(),
      'includeVerification': _includeVerification.toString(),
      'includeSelfieThumbnails':
          (_includeVerification && _includeSelfieThumbnails).toString(),
      'includeVitals': _includeVitals.toString(),
      'includeReports': _includeReports.toString(),
    };
  }

  Future<void> _pickCustomRange() async {
    final now = DateTime.now();
    final picked = await showDateRangePicker(
      context: context,
      firstDate: DateTime(2020),
      lastDate: now,
      initialDateRange: _customRange ??
          DateTimeRange(
            start: now.subtract(const Duration(days: 30)),
            end: now,
          ),
    );
    if (picked != null && mounted) {
      setState(() {
        _customRange = picked;
        _selectedRange = _PdfDateRange.custom;
      });
    }
  }

  Future<void> _handleShareWithPin() async {
    if (!_hasAnySection || _isSharing) return;

    setState(() => _isSharing = true);
    final queryParams = _buildQueryParams();

    // Compute a safe non-zero share origin rect for iOS / iPadOS share sheet
    final screenSize = MediaQuery.of(context).size;
    final origin = widget.shareOrigin ??
        Rect.fromLTWH(
          screenSize.width / 2 - 1,
          screenSize.height / 2 - 1,
          2,
          2,
        );

    try {
      await AppLockManager().requestPinVerification(
        context,
        reason: "Enter PIN to share full health summary PDF",
        loadingTitle: "Generating Health Report",
        loadingSubtitle:
            "Compiling your selected records into one PDF...\nPlease wait a moment.",
        onVerified: () async {
          final response = await dioClient.ref!.get<List<int>>(
            ApiUrls.exportFullSummaryPdf,
            queryParameters: queryParams,
            options: Options(
              responseType: ResponseType.bytes,
              receiveTimeout: const Duration(seconds: 45),
              headers: {'Accept': 'application/pdf'},
            ),
          );

          if (response.statusCode != 200 ||
              response.data == null ||
              response.data!.isEmpty) {
            throw Exception("Could not generate health report PDF.");
          }

          final tempDir = await getTemporaryDirectory();
          final dateStr = DateFormat('yyyy-MM-dd').format(DateTime.now());
          final fileName = "Medikto_Full_Health_Summary_$dateStr.pdf";
          final filePath = "${tempDir.path}/$fileName";

          final file = File(filePath);
          await file.writeAsBytes(response.data!, flush: true);

          await SharePlus.instance.share(
            ShareParams(
              files: [
                XFile(
                  filePath,
                  mimeType: 'application/pdf',
                  name: fileName,
                ),
              ],
              subject: "Medikto Complete Health Summary",
              text: "Please find attached my Medikto Complete Health Summary PDF.",
              sharePositionOrigin: origin,
            ),
          );
        },
      );

      if (mounted) {
        Navigator.of(context).pop();
      }
    } catch (e) {
      if (mounted) {
        AppToasts.showError(
          context,
          "Unable to share PDF right now. Please try again.",
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSharing = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final colors = context.themeColors;
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;

    return Container(
      padding: EdgeInsets.fromLTRB(20, 12, 20, 24 + bottomInset),
      decoration: BoxDecoration(
        color: colors.card,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        border: Border.all(color: colors.border),
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                margin: const EdgeInsets.only(bottom: 16),
                decoration: BoxDecoration(
                  color: colors.border,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: colors.accentSubtle,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    Icons.picture_as_pdf_rounded,
                    color: colors.accentPrimary,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        context.l10n.shareFullHealthPdf,
                        style: TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                          color: colors.textPrimary,
                        ),
                      ),
                      Text(
                        context.l10n.shareFullHealthPdfSubtitle,
                        style: TextStyle(
                          fontSize: 12,
                          color: colors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 18),

            Text(
              context.l10n.dateRange,
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.8,
                color: colors.textMuted,
              ),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _buildRangeChip(context.l10n.last7Days, _PdfDateRange.last7, colors),
                _buildRangeChip(context.l10n.last30Days, _PdfDateRange.last30, colors),
                _buildRangeChip(context.l10n.last90Days, _PdfDateRange.last90, colors),
                _buildRangeChip(context.l10n.allTime, _PdfDateRange.allTime, colors),
                ChoiceChip(
                  label: Text(
                    _selectedRange == _PdfDateRange.custom &&
                            _customRange != null
                        ? "${DateFormat('dd MMM').format(_customRange!.start)} - ${DateFormat('dd MMM').format(_customRange!.end)}"
                        : context.l10n.customRange,
                  ),
                  selected: _selectedRange == _PdfDateRange.custom,
                  onSelected: (_) => _pickCustomRange(),
                  selectedColor: colors.accentPrimary,
                  labelStyle: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: _selectedRange == _PdfDateRange.custom
                        ? colors.onAccentPrimary
                        : colors.textPrimary,
                  ),
                  backgroundColor: colors.cardSecondary,
                ),
              ],
            ),
            const SizedBox(height: 18),

            Text(
              context.l10n.chooseSectionsToInclude.toUpperCase(),
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 0.8,
                color: colors.textMuted,
              ),
            ),
            const SizedBox(height: 6),
            _buildSectionTile(
              title: context.l10n.includeMedications,
              subtitle: context.l10n.pdfMedicationsSubtitle,
              value: _includeMedications,
              onChanged: (v) => setState(() => _includeMedications = v),
              colors: colors,
            ),
            _buildSectionTile(
              title: context.l10n.includeVerification,
              subtitle: context.l10n.pdfVerificationSubtitle,
              value: _includeVerification,
              onChanged: (v) => setState(() {
                _includeVerification = v;
                if (!v) _includeSelfieThumbnails = false;
              }),
              colors: colors,
            ),
            if (_includeVerification)
              Padding(
                padding: const EdgeInsets.only(left: 24, bottom: 4),
                child: SwitchListTile.adaptive(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  activeThumbColor: colors.accentPrimary,
                  title: Text(
                    context.l10n.includeSelfieThumbnails,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: colors.textPrimary,
                    ),
                  ),
                  subtitle: Text(
                    context.l10n.pdfSelfieThumbnailsSubtitle,
                    style: TextStyle(fontSize: 11, color: colors.textMuted),
                  ),
                  value: _includeSelfieThumbnails,
                  onChanged: (v) =>
                      setState(() => _includeSelfieThumbnails = v),
                ),
              ),
            _buildSectionTile(
              title: context.l10n.includeVitals,
              subtitle: context.l10n.pdfVitalsSubtitle,
              value: _includeVitals,
              onChanged: (v) => setState(() => _includeVitals = v),
              colors: colors,
            ),
            _buildSectionTile(
              title: context.l10n.includeReports,
              subtitle: context.l10n.pdfReportsSubtitle,
              value: _includeReports,
              onChanged: (v) => setState(() => _includeReports = v),
              colors: colors,
            ),
            const SizedBox(height: 16),

            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed:
                    (_hasAnySection && !_isSharing) ? _handleShareWithPin : null,
                icon: _isSharing
                    ? SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: colors.onAccentPrimary,
                        ),
                      )
                    : const Icon(Icons.lock_outline_rounded, size: 18),
                label: Text(
                  _isSharing ? context.l10n.generatingPdf : context.l10n.verifyPinAndShare,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                style: ElevatedButton.styleFrom(
                  backgroundColor: colors.accentPrimary,
                  foregroundColor: colors.onAccentPrimary,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                  elevation: 0,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRangeChip(
    String label,
    _PdfDateRange value,
    AppThemeColors colors,
  ) {
    final selected = _selectedRange == value;
    return ChoiceChip(
      label: Text(label),
      selected: selected,
      onSelected: (_) => setState(() => _selectedRange = value),
      selectedColor: colors.accentPrimary,
      backgroundColor: colors.cardSecondary,
      labelStyle: TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        color: selected ? colors.onAccentPrimary : colors.textPrimary,
      ),
    );
  }

  Widget _buildSectionTile({
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
    required AppThemeColors colors,
  }) {
    return CheckboxListTile(
      dense: true,
      contentPadding: EdgeInsets.zero,
      controlAffinity: ListTileControlAffinity.leading,
      activeColor: colors.accentPrimary,
      checkColor: colors.onAccentPrimary,
      value: value,
      onChanged: (v) => onChanged(v ?? false),
      title: Text(
        title,
        style: TextStyle(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: colors.textPrimary,
        ),
      ),
      subtitle: Text(
        subtitle,
        style: TextStyle(fontSize: 11.5, color: colors.textSecondary),
      ),
    );
  }
}
