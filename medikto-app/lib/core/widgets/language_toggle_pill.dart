import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:medikto/core/constants/app_themes.dart';
import 'package:medikto/core/localization/locale_provider.dart';

/// Compact "^" language toggle pill (EN / తెలుగు / हिन्दी / اردو)
/// that switches the entire app language instantly without restart.
class LanguageTogglePill extends ConsumerWidget {
  final bool compact;
  final bool showLeadingIcon;

  const LanguageTogglePill({
    super.key,
    this.compact = true,
    this.showLeadingIcon = false,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final locale = ref.watch(localeNotifierProvider);
    final current = getLanguageOption(locale.languageCode);
    final colors = context.themeColors;

    return PopupMenuButton<String>(
      tooltip: 'Language',
      offset: const Offset(0, 42),
      color: colors.surface,
      elevation: 8,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: BorderSide(color: colors.border, width: 1),
      ),
      onSelected: (code) {
        ref.read(localeNotifierProvider.notifier).setLocaleCode(code);
      },
      itemBuilder: (ctx) => kSupportedAppLanguages.map((lang) {
        final isSelected = lang.code == locale.languageCode;
        return PopupMenuItem<String>(
          value: lang.code,
          height: 44,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 28,
                    height: 24,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: isSelected
                          ? colors.accentPrimary.withValues(alpha: 0.14)
                          : colors.bg,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      lang.shortCode,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: isSelected ? colors.accentPrimary : colors.textSecondary,
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        lang.nativeName,
                        style: TextStyle(
                          fontSize: 13.5,
                          fontWeight:
                              isSelected ? FontWeight.w700 : FontWeight.w500,
                          color: isSelected ? colors.accentPrimary : colors.textPrimary,
                        ),
                      ),
                      if (lang.nativeName != lang.englishName)
                        Text(
                          lang.englishName,
                          style: TextStyle(
                            fontSize: 10.5,
                            color: colors.textMuted,
                          ),
                        ),
                    ],
                  ),
                ],
              ),
              if (isSelected)
                Icon(Icons.check_rounded, size: 17, color: colors.accentPrimary),
            ],
          ),
        );
      }).toList(),
      child: Container(
        height: compact ? 32 : 34,
        padding: EdgeInsets.symmetric(horizontal: compact ? 10 : 12),
        decoration: BoxDecoration(
          color: colors.surface,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: colors.border, width: 1),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (showLeadingIcon) ...[
              Icon(
                Icons.translate_rounded,
                size: compact ? 14 : 15,
                color: colors.accentPrimary,
              ),
              const SizedBox(width: 5),
            ],
            Text(
              compact ? current.shortCode : current.nativeName,
              style: TextStyle(
                fontSize: compact ? 11.5 : 13,
                fontWeight: FontWeight.w600,
                color: colors.textPrimary,
              ),
            ),
            const SizedBox(width: 4),
            Icon(
              Icons.keyboard_arrow_up_rounded,
              size: compact ? 16 : 18,
              color: colors.textSecondary,
            ),
          ],
        ),
      ),
    );
  }
}
