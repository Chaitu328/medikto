import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:medikto/bottom_bar.dart';
import 'package:medikto/core/constants/app_themes.dart';
import 'package:medikto/core/network/base_response.dart';
import 'package:medikto/core/network/toast_utils.dart';
import 'package:medikto/core/security/app_lock_manager.dart';
import 'package:medikto/features/auth/data/managers/auth_manager.dart';
import 'package:medikto/features/auth/pin/set_pin_screen.dart';
import 'package:medikto/features/profile/data/profile_manager.dart';

class PinLockScreen extends StatefulWidget {
  final String? userId;
  final String? targetDoseId;

  const PinLockScreen({
    super.key,
    this.userId,
    this.targetDoseId,
  });

  @override
  State<PinLockScreen> createState() => _PinLockScreenState();
}

class _PinLockScreenState extends State<PinLockScreen> with SingleTickerProviderStateMixin {
  String _enteredPin = "";
  String? _resolvedUserId;
  bool _isVerifying = false;
  String? _errorMessage;
  int _failedAttempts = 0;
  DateTime? _lockoutUntil;
  late AnimationController _shakeController;

  @override
  void initState() {
    super.initState();
    _shakeController = AnimationController(
      duration: const Duration(milliseconds: 400),
      vsync: this,
    );
    _resolveUserId();
  }

  @override
  void dispose() {
    _shakeController.dispose();
    super.dispose();
  }

  Future<void> _resolveUserId() async {
    _resolvedUserId = widget.userId ?? await AppLockManager().getActiveUserId();
    if (mounted) setState(() {});
  }

  bool _isLockedOut() {
    if (_lockoutUntil == null) return false;
    if (DateTime.now().isBefore(_lockoutUntil!)) {
      return true;
    }
    _lockoutUntil = null;
    return false;
  }

  void _onDigitPressed(String digit) {
    if (_isLockedOut()) {
      final remaining = _lockoutUntil!.difference(DateTime.now()).inSeconds;
      AppToasts.showError(context, "Too many failed attempts. Please wait $remaining seconds.");
      return;
    }

    if (_enteredPin.length < 4 && !_isVerifying) {
      HapticFeedback.lightImpact();
      setState(() {
        _errorMessage = null;
        _enteredPin += digit;
        if (_enteredPin.length == 4) {
          _isVerifying = true;
        }
      });

      // Wait exactly one frame so Flutter renders the 4th filled dot,
      // then verify immediately — no artificial delay.
      if (_enteredPin.length == 4) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted) _verifyEnteredPin();
        });
      }
    }
  }

  void _onDeletePressed() {
    if (_enteredPin.isNotEmpty && !_isVerifying) {
      HapticFeedback.lightImpact();
      setState(() {
        _errorMessage = null;
        _enteredPin = _enteredPin.substring(0, _enteredPin.length - 1);
      });
    }
  }

  void _onClearPressed() {
    if (_enteredPin.isNotEmpty && !_isVerifying) {
      HapticFeedback.mediumImpact();
      setState(() {
        _errorMessage = null;
        _enteredPin = "";
      });
    }
  }

  Future<void> _verifyEnteredPin() async {
    final userId = _resolvedUserId ?? await AppLockManager().getActiveUserId();
    if (userId == null || userId.isEmpty) {
      setState(() => _isVerifying = false);
      if (mounted) {
        AppToasts.showError(context, "User session not found.");
      }
      return;
    }

    final isValid = await AppLockManager().verifyPin(userId, _enteredPin);

    if (isValid) {
      HapticFeedback.mediumImpact();
      AppLockManager().unlockApp();

      if (!mounted) return;
      Navigator.pushAndRemoveUntil(
        context,
        MaterialPageRoute(
          builder: (_) => BaseBottomNavigationPage(
            index: widget.targetDoseId != null ? 1 : 0,
            pendingDoseId: widget.targetDoseId,
          ),
        ),
        (route) => false,
      );
    } else {
      HapticFeedback.heavyImpact();
      _shakeController.forward(from: 0.0);
      _failedAttempts++;

      if (_failedAttempts >= 5) {
        _lockoutUntil = DateTime.now().add(const Duration(seconds: 30));
        _failedAttempts = 0;
      }

      setState(() {
        _isVerifying = false;
        _errorMessage = "Incorrect PIN. Please try again.";
        _enteredPin = "";
      });
    }
  }

  Future<void> _handleForgotPin() async {
    final colors = context.themeColors;
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => Center(child: CircularProgressIndicator(color: colors.accentPrimary)),
    );

    try {
      final profileResp = await ProfileManager().getProfile();
      if (!mounted) return;
      Navigator.pop(context); // close loader

      String? phone;
      if (profileResp.status == ResponseStatus.SUCCESS && profileResp.data != null) {
        phone = profileResp.data.phone;
      }

      if (phone == null || phone.isEmpty) {
        AppToasts.showError(context, "Registered phone number not found. Please log in again.");
        return;
      }

      _showForgotPinOtpFlow(phone);
    } catch (e) {
      if (mounted) {
        Navigator.pop(context);
        AppToasts.showError(context, "Failed to initiate PIN reset: $e");
      }
    }
  }

  void _showForgotPinOtpFlow(String phone) {
    final colors = context.themeColors;
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (_) => Center(child: CircularProgressIndicator(color: colors.accentPrimary)),
    );

    authManager.sendFirebaseOTP(
      phone: phone,
      onCodeSent: (verificationId, resendToken) {
        if (mounted) {
          Navigator.pop(context); // close loading
          _showOtpDialog(phone, verificationId);
        }
      },
      onVerificationFailed: (FirebaseAuthException e) {
        if (mounted) {
          Navigator.pop(context);
          AppToasts.showError(context, e.message ?? "Failed to send verification code");
        }
      },
    );
  }

  void _showOtpDialog(String phone, String verificationId) {
    final colors = context.themeColors;
    final pinController = TextEditingController();
    bool dialogLoading = false;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (dialogCtx) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              backgroundColor: colors.surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: BorderSide(color: colors.border),
              ),
              title: Text(
                "Reset App PIN",
                style: TextStyle(color: colors.textPrimary, fontWeight: FontWeight.bold),
              ),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    "Enter the 6-digit code sent to $phone to reset your Medikto PIN.",
                    style: TextStyle(color: colors.textSecondary, fontSize: 13),
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: pinController,
                    keyboardType: TextInputType.number,
                    maxLength: 6,
                    style: TextStyle(
                      color: colors.textPrimary,
                      letterSpacing: 8,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                    textAlign: TextAlign.center,
                    decoration: InputDecoration(
                      hintText: "------",
                      hintStyle: TextStyle(color: colors.textMuted),
                      filled: true,
                      fillColor: colors.inputFill,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(10),
                        borderSide: BorderSide(color: colors.border),
                      ),
                    ),
                  ),
                  if (dialogLoading)
                    Padding(
                      padding: const EdgeInsets.only(top: 10),
                      child: CircularProgressIndicator(color: colors.accentPrimary),
                    ),
                ],
              ),
              actions: [
                if (!dialogLoading) ...[
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: Text("Cancel", style: TextStyle(color: colors.textMuted)),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: colors.accentPrimary,
                      foregroundColor: colors.onAccentPrimary,
                    ),
                    onPressed: () async {
                      if (pinController.text.length != 6) return;
                      setDialogState(() => dialogLoading = true);

                      try {
                        final credential = PhoneAuthProvider.credential(
                          verificationId: verificationId,
                          smsCode: pinController.text,
                        );
                        await FirebaseAuth.instance.signInWithCredential(credential);

                        if (!mounted) return;
                        Navigator.pop(dialogCtx); // close dialog

                        // Route to SetPinScreen in reset mode
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => SetPinScreen(
                              userId: _resolvedUserId,
                              isResetMode: true,
                              targetDoseId: widget.targetDoseId,
                            ),
                          ),
                        );
                      } catch (e) {
                        setDialogState(() => dialogLoading = false);
                        AppToasts.showError(context, "Invalid OTP code. Please try again.");
                      }
                    },
                    child: const Text("Verify & Reset"),
                  ),
                ],
              ],
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final colors = context.themeColors;
    final size = MediaQuery.sizeOf(context);

    return Scaffold(
      backgroundColor: colors.bg,
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) {
            final isLandscape = constraints.maxWidth > constraints.maxHeight && constraints.maxHeight < 560;

            final headerSection = Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: isLandscape ? 54 : 68,
                  height: isLandscape ? 54 : 68,
                  decoration: BoxDecoration(
                    color: colors.accentSubtle,
                    shape: BoxShape.circle,
                    border: Border.all(color: colors.accentBorder),
                  ),
                  child: Icon(
                    Icons.lock_rounded,
                    color: colors.accentPrimary,
                    size: isLandscape ? 28 : 34,
                  ),
                ),
                SizedBox(height: isLandscape ? 12 : 24),
                Text(
                  "Enter Medikto PIN",
                  style: TextStyle(
                    fontSize: isLandscape ? 20 : 24,
                    fontWeight: FontWeight.bold,
                    color: colors.textPrimary,
                  ),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 6),
                Text(
                  "Enter your 4-digit PIN to access your account",
                  style: TextStyle(
                    fontSize: 13.5,
                    color: colors.textSecondary,
                  ),
                  textAlign: TextAlign.center,
                ),
                SizedBox(height: isLandscape ? 18 : 28),
                AnimatedBuilder(
                  animation: _shakeController,
                  builder: (context, child) {
                    final offset = 10.0 * (1.0 - _shakeController.value) * (sin(_shakeController.value * 3.14159 * 4));
                    return Transform.translate(
                      offset: Offset(offset, 0),
                      child: child,
                    );
                  },
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: List.generate(4, (index) {
                      final isFilled = index < _enteredPin.length;
                      final hasError = _errorMessage != null;
                      return AnimatedContainer(
                        duration: const Duration(milliseconds: 150),
                        margin: const EdgeInsets.symmetric(horizontal: 12),
                        width: 18,
                        height: 18,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: isFilled
                              ? (hasError ? AppColors.statusMissed : colors.accentPrimary)
                              : Colors.transparent,
                          border: Border.all(
                            color: hasError
                                ? AppColors.statusMissed
                                : (isFilled ? colors.accentPrimary : colors.border),
                            width: 2,
                          ),
                        ),
                      );
                    }),
                  ),
                ),
                if (_errorMessage != null) ...[
                  const SizedBox(height: 12),
                  Text(
                    _errorMessage!,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      color: AppColors.statusMissed,
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
                if (_isVerifying) ...[
                  const SizedBox(height: 12),
                  Center(child: CircularProgressIndicator(color: colors.accentPrimary)),
                ],
                if (isLandscape) ...[
                  const SizedBox(height: 8),
                  TextButton(
                    onPressed: _handleForgotPin,
                    child: Text(
                      "Forgot PIN?",
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: colors.accentMedium,
                      ),
                    ),
                  ),
                ],
              ],
            );

            return SingleChildScrollView(
              physics: const BouncingScrollPhysics(),
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
              child: ConstrainedBox(
                constraints: BoxConstraints(
                  minHeight: (constraints.maxHeight - 32).clamp(0, double.infinity),
                ),
                child: isLandscape
                    ? Center(
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(maxWidth: 760),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.center,
                            children: [
                              Expanded(child: headerSection),
                              const SizedBox(width: 24),
                              Expanded(child: _buildKeypad(colors)),
                            ],
                          ),
                        ),
                      )
                    : Center(
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(maxWidth: 460),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Padding(
                                padding: EdgeInsets.only(top: (size.height * 0.04).clamp(8, 32)),
                                child: headerSection,
                              ),
                              const SizedBox(height: 24),
                              Column(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  _buildKeypad(colors),
                                  const SizedBox(height: 12),
                                  TextButton(
                                    onPressed: _handleForgotPin,
                                    child: Text(
                                      "Forgot PIN?",
                                      style: TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w600,
                                        color: colors.accentMedium,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildKeypad(AppThemeColors colors) {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            _buildKeypadButton("1", colors),
            _buildKeypadButton("2", colors),
            _buildKeypadButton("3", colors),
          ],
        ),
        const SizedBox(height: 14),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            _buildKeypadButton("4", colors),
            _buildKeypadButton("5", colors),
            _buildKeypadButton("6", colors),
          ],
        ),
        const SizedBox(height: 14),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            _buildKeypadButton("7", colors),
            _buildKeypadButton("8", colors),
            _buildKeypadButton("9", colors),
          ],
        ),
        const SizedBox(height: 14),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            _buildActionKey(
              icon: Icons.refresh,
              onTap: _onClearPressed,
              colors: colors,
            ),
            _buildKeypadButton("0", colors),
            _buildActionKey(
              icon: Icons.backspace_outlined,
              onTap: _onDeletePressed,
              colors: colors,
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildKeypadButton(String digit, AppThemeColors colors) {
    return InkWell(
      onTap: () => _onDigitPressed(digit),
      borderRadius: BorderRadius.circular(40),
      child: Container(
        width: 72,
        height: 72,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: colors.card,
          border: Border.all(color: colors.borderSubtle),
          boxShadow: [
            BoxShadow(
              color: colors.shadowColor,
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Text(
          digit,
          style: TextStyle(
            fontSize: 26,
            fontWeight: FontWeight.w600,
            color: colors.textPrimary,
          ),
        ),
      ),
    );
  }

  Widget _buildActionKey({
    required IconData icon,
    required VoidCallback onTap,
    required AppThemeColors colors,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(40),
      child: Container(
        width: 72,
        height: 72,
        alignment: Alignment.center,
        child: Icon(
          icon,
          color: colors.textSecondary,
          size: 26,
        ),
      ),
    );
  }
}

enum PinVerificationStep { entering, preparing }

/// Modal sheet for inline 4-digit PIN verification before sensitive actions (e.g. sharing)
class PinVerificationModal extends StatefulWidget {
  final String userId;
  final String reason;
  final Future<void> Function()? onVerified;
  final String? loadingTitle;
  final String? loadingSubtitle;

  const PinVerificationModal({
    super.key,
    required this.userId,
    required this.reason,
    this.onVerified,
    this.loadingTitle,
    this.loadingSubtitle,
  });

  @override
  State<PinVerificationModal> createState() => _PinVerificationModalState();
}

class _PinVerificationModalState extends State<PinVerificationModal> {
  PinVerificationStep _step = PinVerificationStep.entering;
  String _enteredPin = "";
  String? _errorMessage;
  bool _isVerifying = false;

  void _onDigit(String d) {
    if (_enteredPin.length < 4 && !_isVerifying && _step == PinVerificationStep.entering) {
      HapticFeedback.lightImpact();
      setState(() {
        _errorMessage = null;
        _enteredPin += d;
      });
    }
  }

  void _onDelete() {
    if (_enteredPin.isNotEmpty && !_isVerifying && _step == PinVerificationStep.entering) {
      HapticFeedback.lightImpact();
      setState(() {
        _errorMessage = null;
        _enteredPin = _enteredPin.substring(0, _enteredPin.length - 1);
      });
    }
  }

  void _onOkPressed() {
    if (_enteredPin.length == 4 && !_isVerifying && _step == PinVerificationStep.entering) {
      _verify();
    } else if (_enteredPin.length < 4) {
      HapticFeedback.lightImpact();
      setState(() {
        _errorMessage = "Please enter all 4 digits";
      });
    }
  }

  Future<void> _verify() async {
    setState(() {
      _isVerifying = true;
    });

    final isValid = await AppLockManager().verifyPin(widget.userId, _enteredPin);
    if (!mounted) return;

    if (isValid) {
      HapticFeedback.mediumImpact();

      if (widget.onVerified != null) {
        // Morph sheet in-place to the loading state instantly
        setState(() {
          _step = PinVerificationStep.preparing;
          _errorMessage = null;
        });

        try {
          await widget.onVerified!();
          if (mounted) {
            Navigator.pop(context, true);
          }
        } catch (e) {
          if (mounted) {
            setState(() {
              _step = PinVerificationStep.entering;
              _isVerifying = false;
              _errorMessage = "Operation failed. Please try again.";
              _enteredPin = "";
            });
          }
        }
      } else {
        Navigator.pop(context, true);
      }
    } else {
      HapticFeedback.heavyImpact();
      setState(() {
        _isVerifying = false;
        _errorMessage = "Incorrect PIN";
        _enteredPin = "";
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final colors = context.themeColors;

    return PopScope(
      canPop: _step != PinVerificationStep.preparing,
      child: Container(
        decoration: BoxDecoration(
          color: colors.surface,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 200),
          child: _step == PinVerificationStep.preparing
              ? _buildPreparingView(colors)
              : _buildEnteringView(colors),
        ),
      ),
    );
  }

  Widget _buildPreparingView(AppThemeColors colors) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: colors.accentPrimary.withAlpha(25),
              shape: BoxShape.circle,
            ),
            child: SizedBox(
              width: 34,
              height: 34,
              child: CircularProgressIndicator(
                strokeWidth: 3,
                color: colors.accentPrimary,
              ),
            ),
          ),
          const SizedBox(height: 20),
          Text(
            widget.loadingTitle ?? "Preparing your health records",
            style: TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.bold,
              color: colors.textPrimary,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          Text(
            widget.loadingSubtitle ?? "Creating your secure PDF summary...\nPlease wait a moment.",
            style: TextStyle(
              fontSize: 13,
              color: colors.textSecondary,
              height: 1.4,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 12),
        ],
      ),
    );
  }

  Widget _buildEnteringView(AppThemeColors colors) {
    return Column(
      key: const ValueKey('entering_view'),
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              "App Security Check",
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: colors.textPrimary,
              ),
            ),
            IconButton(
              icon: Icon(Icons.close, color: colors.textMuted),
              onPressed: () => Navigator.pop(context, false),
            ),
          ],
        ),
        const SizedBox(height: 6),
        Text(
          widget.reason,
          style: TextStyle(fontSize: 13, color: colors.textSecondary),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 20),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: List.generate(4, (i) {
            final filled = i < _enteredPin.length;
            return Container(
              margin: const EdgeInsets.symmetric(horizontal: 10),
              width: 16,
              height: 16,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: filled ? colors.accentPrimary : Colors.transparent,
                border: Border.all(
                  color: _errorMessage != null ? AppColors.statusMissed : colors.accentPrimary,
                  width: 2,
                ),
              ),
            );
          }),
        ),
        if (_errorMessage != null) ...[
          const SizedBox(height: 10),
          Text(
            _errorMessage!,
            style: const TextStyle(color: AppColors.statusMissed, fontSize: 12),
          ),
        ],
        const SizedBox(height: 20),
        // Compact Keypad with OK button
        _buildCompactKeypad(colors),
        const SizedBox(height: 10),
      ],
    );
  }

  Widget _buildCompactKeypad(AppThemeColors colors) {
    return Column(
      children: [
        for (var row in [
          ["1", "2", "3"],
          ["4", "5", "6"],
          ["7", "8", "9"],
        ]) ...[
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: row.map((d) => _compactKey(d, colors)).toList(),
          ),
          const SizedBox(height: 10),
        ],
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceEvenly,
          children: [
            _buildOkButton(colors),
            _compactKey("0", colors),
            InkWell(
              onTap: _onDelete,
              borderRadius: BorderRadius.circular(30),
              child: SizedBox(
                width: 60,
                height: 60,
                child: Icon(Icons.backspace_outlined, color: colors.textSecondary, size: 22),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildOkButton(AppThemeColors colors) {
    final isReady = _enteredPin.length == 4 && !_isVerifying;

    return InkWell(
      onTap: _onOkPressed,
      borderRadius: BorderRadius.circular(30),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        width: 60,
        height: 60,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: isReady ? colors.accentPrimary : colors.card,
          border: Border.all(
            color: isReady ? colors.accentPrimary : colors.borderSubtle,
            width: isReady ? 1.5 : 1.0,
          ),
          boxShadow: isReady
              ? [
                  BoxShadow(
                    color: colors.accentPrimary.withAlpha(80),
                    blurRadius: 8,
                    offset: const Offset(0, 2),
                  ),
                ]
              : null,
        ),
        child: Text(
          "OK",
          style: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
            color: isReady ? Colors.white : colors.textMuted,
            letterSpacing: 0.5,
          ),
        ),
      ),
    );
  }

  Widget _compactKey(String d, AppThemeColors colors) {
    return InkWell(
      onTap: () => _onDigit(d),
      borderRadius: BorderRadius.circular(30),
      child: Container(
        width: 60,
        height: 60,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: colors.card,
          border: Border.all(color: colors.borderSubtle),
        ),
        child: Text(
          d,
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.w600, color: colors.textPrimary),
        ),
      ),
    );
  }
}
