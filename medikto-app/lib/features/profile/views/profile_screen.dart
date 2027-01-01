import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:medikto/core/constants/app_themes.dart';
import 'package:medikto/core/localization/locale_provider.dart';
import 'package:medikto/core/widgets/language_toggle_pill.dart';
import 'package:medikto/core/network/base_response.dart';
import 'package:medikto/core/network/dio_client.dart';
import 'package:medikto/core/network/toast_utils.dart';
import 'package:medikto/core/theme/theme_provider.dart';
import 'package:medikto/core/utils/storage_keys.dart';
import 'package:medikto/core/utils/widgets/custom_appbar.dart';
import 'package:medikto/features/auth/login_view/login_screen.dart';
import 'package:medikto/features/home/notifications/notification_screen.dart';
import 'package:medikto/features/home/premium_plans_views/premium_plans.dart';
import 'package:medikto/features/profile/data/profile_manager.dart';
import 'package:medikto/features/profile/data/profile_provider.dart';
import 'package:medikto/features/profile/models/profile_model.dart';
import 'package:medikto/features/profile/views/edit_profile.dart';
import 'package:medikto/features/profile/views/connected_hospitals_screen.dart';
import 'package:medikto/features/profile/views/manage_caretakers_screen.dart';
import 'package:medikto/features/profile/views/faq_screen.dart';
import 'package:medikto/features/profile/views/contact_support_screen.dart';
import 'package:medikto/features/profile/views/policies_and_terms_screen.dart';
import 'package:medikto/features/profile/views/report_issue_screen.dart';
import 'package:medikto/core/security/app_lock_manager.dart';
import 'package:medikto/features/auth/pin/pin_lock_screen.dart';
import 'package:medikto/features/profile/views/change_pin_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  bool isSwitched = true;

  @override
  void initState() {
    super.initState();
    _loadNotificationPreference();
  }

  Future<void> _loadNotificationPreference() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      isSwitched = prefs.getBool(StorageKeys.notificationsEnabled) ?? true;
    });
  }

  void _showThemeSelectorDialog(BuildContext context) {
    final currentTheme = ref.read(themeNotifierProvider);
    final colors = context.themeColors;

    showDialog(
      context: context,
      builder: (ctx) {
        return AlertDialog(
          backgroundColor: colors.surface,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20),
            side: BorderSide(color: colors.border),
          ),
          title: Text(
            context.l10n.selectTheme,
            style: TextStyle(
              color: colors.textPrimary,
              fontWeight: FontWeight.bold,
              fontSize: 18,
            ),
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              RadioListTile<ThemeMode>(
                value: ThemeMode.dark,
                groupValue: currentTheme,
                activeColor: colors.accent,
                title: Text(
                  context.l10n.darkThemeDefault,
                  style: TextStyle(
                    color: colors.textPrimary,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                subtitle: Text(
                  context.l10n.sleekDarkInterface,
                  style: TextStyle(color: colors.textMuted, fontSize: 12),
                ),
                secondary: const Icon(Icons.dark_mode_outlined, color: Colors.blueAccent),
                onChanged: (mode) {
                  if (mode != null) {
                    ref.read(themeNotifierProvider.notifier).setTheme(mode);
                    Navigator.pop(ctx);
                  }
                },
              ),
              const SizedBox(height: 8),
              RadioListTile<ThemeMode>(
                value: ThemeMode.light,
                groupValue: currentTheme,
                activeColor: colors.accent,
                title: Text(
                  context.l10n.lightTheme,
                  style: TextStyle(
                    color: colors.textPrimary,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                subtitle: Text(
                  context.l10n.crispLightInterface,
                  style: TextStyle(color: colors.textMuted, fontSize: 12),
                ),
                secondary: const Icon(Icons.light_mode_outlined, color: Colors.amber),
                onChanged: (mode) {
                  if (mode != null) {
                    ref.read(themeNotifierProvider.notifier).setTheme(mode);
                    Navigator.pop(ctx);
                  }
                },
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: Text(
                context.l10n.cancel,
                style: TextStyle(color: colors.textSecondary),
              ),
            ),
          ],
        );
      },
    );
  }

  void _showLogoutDialog() {
    final colors = context.themeColors;

    showDialog(
      context: context,
      builder: (_) {
        return AlertDialog(
          backgroundColor: colors.surface,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: BorderSide(color: colors.border),
          ),
          title: Text(context.l10n.logout, style: TextStyle(color: colors.textPrimary)),
          content: Text(
            context.l10n.logoutConfirm,
            style: TextStyle(color: colors.textSecondary),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: Text(
                context.l10n.cancel,
                style: TextStyle(color: colors.textMuted),
              ),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primaryAccent,
                foregroundColor: Colors.black,
              ),
              onPressed: () async {
                Navigator.pop(context);
                final prefs = await SharedPreferences.getInstance();

                await prefs.remove(StorageKeys.token);
                await prefs.remove(StorageKeys.refreshToken);
                await prefs.remove(StorageKeys.userId);
                AppLockManager().lockApp();

                AppToasts.showSuccess(context, "Logged out successfully");
                await Future.delayed(const Duration(milliseconds: 500));

                if (!mounted) return;

                Navigator.pushAndRemoveUntil(
                  context,
                  MaterialPageRoute(builder: (_) => const LoginScreen()),
                  (route) => false,
                );
              },
              child: Text(context.l10n.logout),
            ),
          ],
        );
      },
    );
  }

  void _showDeleteDialog() {
    final colors = context.themeColors;

    showDialog(
      context: context,
      builder: (dialogCtx) {
        bool isDeleting = false;
        return StatefulBuilder(
          builder: (builderCtx, setDialogState) {
            return AlertDialog(
              backgroundColor: colors.surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: BorderSide(color: colors.border),
              ),
              title: Text(
                context.l10n.deleteAccount,
                style: const TextStyle(color: AppColors.statusCritical, fontWeight: FontWeight.bold),
              ),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    context.l10n.deleteAccountWarning,
                    style: TextStyle(color: colors.textSecondary, fontSize: 14),
                  ),
                  if (isDeleting)
                    const Padding(
                      padding: EdgeInsets.only(top: 16.0),
                      child: Center(
                        child: CircularProgressIndicator(color: AppColors.statusCritical),
                      ),
                    ),
                ],
              ),
              actions: [
                if (!isDeleting) ...[
                  TextButton(
                    onPressed: () => Navigator.pop(dialogCtx),
                    child: Text(
                      context.l10n.cancel,
                      style: TextStyle(color: colors.textMuted),
                    ),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.statusCritical,
                      foregroundColor: Colors.white,
                    ),
                    onPressed: () async {
                      setDialogState(() => isDeleting = true);

                      try {
                        final response = await ProfileManager().deleteAccount();

                        if (response.status == ResponseStatus.SUCCESS) {
                          // Fetch userId BEFORE closing dialog / clearing session
                          final prefs = await SharedPreferences.getInstance();
                          final currentUserId = prefs.getString(StorageKeys.userId);

                          // Close the dialog first using its own context
                          if (dialogCtx.mounted) {
                            Navigator.of(dialogCtx).pop();
                          }

                          // Show toast while the ProfileScreen widget is still mounted
                          // (logoutUser() will replace the entire navigator stack immediately after)
                          if (mounted) {
                            AppToasts.showSuccess(context, "Account deleted successfully");
                          }

                          // Clear session + navigate to Login via navigatorKey (safe after widget disposal)
                          await dioClient.logoutUser(force: true, userId: currentUserId);
                        } else {
                          // API returned a non-success response – keep session, reset spinner
                          if (dialogCtx.mounted) {
                            setDialogState(() => isDeleting = false);
                          }
                          if (mounted) {
                            AppToasts.showError(context, response.message);
                          }
                        }
                      } catch (err) {
                        // Network / unexpected error – always reset the spinner so user isn't stuck
                        if (dialogCtx.mounted) {
                          setDialogState(() => isDeleting = false);
                        }
                        if (mounted) {
                          AppToasts.showError(
                            context,
                            "An error occurred while deleting account. Please try again.",
                          );
                        }
                      }
                    },
                    child: Text(context.l10n.deletePermanently),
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
    final screenSize = MediaQuery.sizeOf(context);
    final profileAsync = ref.watch(getProfileProvider);
    final themeMode = ref.watch(themeNotifierProvider);

    final profile = profileAsync.value?.data is ProfileModel
        ? profileAsync.value!.data as ProfileModel
        : null;

    return Scaffold(
      backgroundColor: colors.bg,
      appBar: CustomAppBar(
        title: context.l10n.navProfile,
        showBackButton: false,
        actions: [
          IconButton(
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const NotificationScreen()),
              );
            },
            icon: const Icon(Icons.notifications, color: AppColors.primaryAccent),
          ),
          const SizedBox(width: 10),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 20),
        child: SingleChildScrollView(
          physics: const BouncingScrollPhysics(),
          child: Column(
            children: [
              SizedBox(height: screenSize.height * 0.016),

              /// 🔹 Profile Card
              profileAsync.when(
                data: (response) {
                  if (response.status != ResponseStatus.SUCCESS) {
                    return const SizedBox();
                  }

                  final ProfileModel profile = response.data;
                  final isGuardian = profile.role == "guardian";

                  if (isGuardian) {
                    final hospitalName = profile.hospital != null
                        ? (profile.hospital!['name'] ?? "Unknown Hospital")
                        : "No Hospital Assigned";
                    return GestureDetector(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const EditProfileScreen(),
                          ),
                        );
                      },
                      child: Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: colors.surface,
                          borderRadius: BorderRadius.circular(22),
                          border: Border.all(color: colors.border),
                          boxShadow: [
                            BoxShadow(
                              color: colors.shadowColor,
                              blurRadius: 10,
                              offset: const Offset(0, 4),
                            ),
                          ],
                        ),
                        child: Stack(
                          children: [
                            Positioned(
                              right: 0,
                              top: 0,
                              child: Icon(
                                Icons.edit_outlined,
                                color: colors.accent,
                                size: 20,
                              ),
                            ),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.all(12),
                                      decoration: BoxDecoration(
                                        color: colors.accentSubtle,
                                        shape: BoxShape.circle,
                                      ),
                                      child: Icon(
                                        Icons.shield_outlined,
                                        color: colors.accent,
                                        size: 28,
                                      ),
                                    ),
                                    const SizedBox(width: 14),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            profile.firstName?.isNotEmpty == true
                                                ? profile.firstName!
                                                : "Guardian",
                                            style: TextStyle(
                                              color: colors.textPrimary,
                                              fontSize: 18,
                                              fontWeight: FontWeight.w700,
                                            ),
                                          ),
                                          const SizedBox(height: 4),
                                          Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 8,
                                              vertical: 2,
                                            ),
                                            decoration: BoxDecoration(
                                              color: AppColors.caretakerPurple.withOpacity(0.15),
                                              borderRadius: BorderRadius.circular(6),
                                            ),
                                            child: Text(
                                              context.l10n.guardianAccountBadge,
                                              style: const TextStyle(
                                                color: AppColors.caretakerPurple,
                                                fontSize: 10,
                                                fontWeight: FontWeight.bold,
                                                letterSpacing: 0.8,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 20),
                                Divider(color: colors.borderSubtle, height: 1),
                                const SizedBox(height: 16),
                                _buildDetailRow(
                                  Icons.phone_outlined,
                                  "Mobile Number",
                                  profile.phone ?? "Not provided",
                                  colors,
                                ),
                                const SizedBox(height: 16),
                                _buildDetailRow(
                                  Icons.local_hospital_outlined,
                                  "Assigned Hospital",
                                  hospitalName,
                                  colors,
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  }

                  return GestureDetector(
                    onTap: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => const EditProfileScreen(),
                        ),
                      );
                    },
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        color: colors.surface,
                        borderRadius: BorderRadius.circular(22),
                        border: Border.all(color: colors.border),
                        boxShadow: [
                          BoxShadow(
                            color: colors.shadowColor,
                            blurRadius: 10,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          /// PROFILE IMAGE
                          Container(
                            height: 72,
                            width: 72,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              border: Border.all(
                                color: colors.accent.withOpacity(0.4),
                                width: 1.5,
                              ),
                              color: colors.cardSecondary,
                              image: profile.profilePic != null &&
                                      profile.profilePic!.isNotEmpty
                                  ? DecorationImage(
                                      image: CachedNetworkImageProvider(
                                        "${profile.profilePic!}?t=${DateTime.now().millisecondsSinceEpoch}",
                                      ),
                                      fit: BoxFit.cover,
                                    )
                                  : null,
                            ),
                            child: profile.profilePic == null ||
                                    profile.profilePic!.isEmpty
                                ? Icon(
                                    Icons.person,
                                    color: colors.accent,
                                    size: 34,
                                  )
                                : null,
                          ),
                          const SizedBox(width: 14),

                          /// DETAILS
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                /// NAME
                                Text(
                                  profile.firstName?.isNotEmpty == true
                                      ? profile.firstName!
                                      : "Medikto User",
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: colors.textPrimary,
                                    fontSize: 18,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 6),

                                /// PHONE
                                Text(
                                  profile.phone ?? "--",
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: colors.textSecondary,
                                    fontSize: 13,
                                  ),
                                ),
                                const SizedBox(height: 14),

                                /// BADGES
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 8,
                                  children: [
                                    /// VERIFIED
                                    if (profile.isVerified == true)
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 10,
                                          vertical: 6,
                                        ),
                                        decoration: BoxDecoration(
                                          color: AppColors.statusNormal.withOpacity(0.12),
                                          borderRadius: BorderRadius.circular(30),
                                        ),
                                        child: Row(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            const Icon(
                                              Icons.verified,
                                              size: 14,
                                              color: AppColors.statusNormal,
                                            ),
                                            const SizedBox(width: 4),
                                            Text(
                                              context.l10n.verifiedBadge,
                                              style: const TextStyle(
                                                color: AppColors.statusNormal,
                                                fontSize: 11,
                                                fontWeight: FontWeight.w600,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),

                                    /// SUBSCRIPTION
                                    InkWell(
                                      borderRadius: BorderRadius.circular(30),
                                      onTap: () => Navigator.push(
                                        context,
                                        MaterialPageRoute(
                                          builder: (_) => const PremiumPlansScreen(),
                                        ),
                                      ),
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 12,
                                          vertical: 6,
                                        ),
                                        decoration: BoxDecoration(
                                          color: profile.isPremium
                                              ? colors.accentSubtle
                                              : colors.cardSecondary,
                                          borderRadius: BorderRadius.circular(30),
                                        ),
                                        child: Row(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            Icon(
                                              profile.isPremium
                                                  ? Icons.workspace_premium
                                                  : Icons.lock_outline,
                                              size: 14,
                                              color: profile.isPremium
                                                  ? colors.accent
                                                  : colors.textSecondary,
                                            ),
                                            const SizedBox(width: 4),
                                            Text(
                                              profile.isTrial
                                                  ? "PREMIUM TRIAL"
                                                  : (profile.isPremium ? "PREMIUM" : "FREE"),
                                              style: TextStyle(
                                                color: profile.isPremium
                                                    ? colors.accent
                                                    : colors.textSecondary,
                                                fontSize: 11,
                                                fontWeight: FontWeight.w700,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),

                          /// EDIT BUTTON
                          InkWell(
                            borderRadius: BorderRadius.circular(14),
                            onTap: () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (_) => const EditProfileScreen(),
                                ),
                              );
                            },
                            child: Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: colors.cardSecondary,
                                borderRadius: BorderRadius.circular(14),
                              ),
                              child: Icon(
                                Icons.edit_outlined,
                                color: colors.accent,
                                size: 20,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
                loading: () => Center(
                  child: CircularProgressIndicator(color: colors.accent),
                ),
                error: (e, _) => const SizedBox(),
              ),

              if (profile?.isPremium != true) ...[
                SizedBox(height: screenSize.height * 0.02),
                _buildPremiumCard(colors, profile),
              ],
              SizedBox(height: screenSize.height * 0.02),

                /// 🔹 Membership & Subscription Section
                _buildSection(
                  title: context.l10n.membershipSection,
                  colors: colors,
                  children: [
                    _ListItem(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const PremiumPlansScreen(),
                          ),
                        );
                      },
                      icon: Icons.workspace_premium_outlined,
                      title: context.l10n.subscriptionAndPlans,
                      subtitle: profile?.isPremium == true
                          ? (profile?.isTrial == true ? "Premium Trial Active" : "Premium Active")
                          : "${context.l10n.upgradeToPremium} (₹199 / month)",
                      trailing: Icons.arrow_forward_ios,
                    ),
                  ],
                ),
                SizedBox(height: screenSize.height * 0.02),

                /// 🔹 Settings Section (Consolidated: Appearance, Notifications, Change PIN, Reset PIN)
                _buildSection(
                  title: context.l10n.settingsSection,
                  colors: colors,
                  children: [
                    /// Theme Selector Item
                    ListTile(
                      dense: true,
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(
                        Icons.palette_outlined,
                        color: colors.textSecondary,
                      ),
                      title: Text(
                        context.l10n.appearance,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                          color: colors.textPrimary,
                        ),
                      ),
                      subtitle: Text(
                        themeMode == ThemeMode.light
                            ? context.l10n.lightTheme
                            : context.l10n.darkThemeDefault,
                        style: TextStyle(
                          fontSize: 12,
                          color: colors.textMuted,
                        ),
                      ),
                      trailing: Icon(
                        Icons.arrow_forward_ios,
                        size: 14,
                        color: colors.textMuted,
                      ),
                      onTap: () => _showThemeSelectorDialog(context),
                    ),
                    Divider(color: colors.borderSubtle, height: 1),

                    /// Language Selector (English / తెలుగు / हिन्दी / اردو)
                    ListTile(
                      dense: true,
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(
                        Icons.translate_rounded,
                        size: 22,
                        color: colors.textSecondary,
                      ),
                      title: Text(
                        context.l10n.language,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                          color: colors.textPrimary,
                        ),
                      ),
                      subtitle: Text(
                        context.l10n.selectLanguage,
                        style: TextStyle(
                          fontSize: 12,
                          color: colors.textMuted,
                        ),
                      ),
                      trailing: const LanguageTogglePill(
                        compact: false,
                        showLeadingIcon: false,
                      ),
                    ),
                    Divider(color: colors.borderSubtle, height: 1),

                    /// Notifications Toggle
                    ListTile(
                      dense: true,
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(
                        Icons.notifications_outlined,
                        color: colors.textSecondary,
                      ),
                      title: Text(
                        context.l10n.notifications,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                          color: colors.textPrimary,
                        ),
                      ),
                      trailing: Transform.scale(
                        scale: 0.8,
                        child: Switch(
                          padding: EdgeInsets.zero,
                          value: isSwitched,
                          onChanged: (value) async {
                            if (!value) {
                              final shouldDisable = await showDialog<bool>(
                                context: context,
                                barrierDismissible: false,
                                builder: (ctx) => AlertDialog(
                                  backgroundColor: colors.surface,
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(20),
                                    side: BorderSide(color: colors.border),
                                  ),
                                  title: Row(
                                    children: [
                                      const Icon(
                                        Icons.warning_amber_rounded,
                                        color: Colors.amberAccent,
                                        size: 28,
                                      ),
                                      const SizedBox(width: 10),
                                      Expanded(
                                        child: Text(
                                          context.l10n.disableNotificationsTitle,
                                          style: TextStyle(
                                            color: colors.textPrimary,
                                            fontSize: 17,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                  content: Text(
                                    context.l10n.disableNotificationsDesc,
                                    style: TextStyle(
                                      color: colors.textSecondary,
                                      fontSize: 14,
                                      height: 1.4,
                                    ),
                                  ),
                                  actions: [
                                    TextButton(
                                      onPressed: () => Navigator.pop(ctx, false),
                                      child: Text(
                                        context.l10n.keepEnabled,
                                        style: TextStyle(
                                          color: colors.accent,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                    TextButton(
                                      onPressed: () => Navigator.pop(ctx, true),
                                      child: Text(
                                        context.l10n.turnOff,
                                        style: const TextStyle(color: AppColors.statusCritical),
                                      ),
                                    ),
                                  ],
                                ),
                              );
                              if (shouldDisable == true) {
                                final prefs = await SharedPreferences.getInstance();
                                await prefs.setBool(StorageKeys.notificationsEnabled, false);
                                setState(() => isSwitched = false);
                              }
                            } else {
                              final prefs = await SharedPreferences.getInstance();
                              await prefs.setBool(StorageKeys.notificationsEnabled, true);
                              setState(() => isSwitched = true);
                            }
                          },
                          activeTrackColor: colors.accent.withAlpha(140),
                          activeThumbColor: colors.accent,
                          inactiveThumbColor: Colors.grey,
                          inactiveTrackColor: colors.border,
                        ),
                      ),
                    ),
                    Divider(color: colors.borderSubtle, height: 1),

                    /// Change App PIN
                    _ListItem(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const ChangePinScreen(),
                          ),
                        );
                      },
                      icon: Icons.lock_outline_rounded,
                      title: context.l10n.changePin,
                      subtitle: context.l10n.securityPin,
                      trailing: Icons.arrow_forward_ios,
                    ),
                    Divider(color: colors.borderSubtle, height: 1),

                    /// Reset App PIN
                    _ListItem(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const PinLockScreen(),
                          ),
                        );
                      },
                      icon: Icons.refresh_rounded,
                      title: context.l10n.resetAppPin,
                      subtitle: context.l10n.resetAppPinDesc,
                      trailing: Icons.arrow_forward_ios,
                    ),
                  ],
                ),

                SizedBox(height: screenSize.height * 0.02),

                /// 🔹 Access Section (Consolidated: Hospital Access & Caretaker Access)
                _buildSection(
                  title: context.l10n.accessSection,
                  colors: colors,
                  children: [
                    _ListItem(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const ConnectedHospitalsScreen(),
                          ),
                        );
                      },
                      icon: Icons.local_hospital_outlined,
                      title: context.l10n.connectedHospitals,
                      trailing: Icons.arrow_forward_ios,
                    ),
                    Divider(color: colors.borderSubtle, height: 1),
                    _ListItem(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const ManageCaretakersScreen(),
                          ),
                        );
                      },
                      icon: Icons.people_outline_rounded,
                      title: context.l10n.manageCaretakers,
                      trailing: Icons.arrow_forward_ios,
                    ),
                  ],
                ),

                SizedBox(height: screenSize.height * 0.02),

                /// 🔹 Help
                _buildSection(
                  title: context.l10n.helpAndFaq,
                  colors: colors,
                  children: [
                    _ListItem(
                      icon: Icons.info_outline,
                      title: context.l10n.helpAndFaq,
                      trailing: Icons.arrow_forward_ios,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const FaqScreen(),
                          ),
                        );
                      },
                    ),
                    _ListItem(
                      icon: Icons.phone_outlined,
                      title: context.l10n.contactSupport,
                      subtitle: context.l10n.userQuery,
                      trailing: Icons.arrow_forward_ios,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const ContactSupportScreen(),
                          ),
                        );
                      },
                    ),
                    _ListItem(
                      icon: Icons.security,
                      title: context.l10n.termsAndConditions,
                      subtitle: context.l10n.privacyPolicy,
                      trailing: Icons.arrow_forward_ios,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const PoliciesAndTermsScreen(),
                          ),
                        );
                      },
                    ),
                    _ListItem(
                      icon: Icons.report_outlined,
                      title: context.l10n.reportIssue,
                      trailing: Icons.arrow_forward_ios,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => const ReportIssueScreen(),
                          ),
                        );
                      },
                    ),
                  ],
                ),

                SizedBox(height: screenSize.height * 0.02),

                /// 🔹 Logout
                _buildSection(
                  colors: colors,
                  children: [
                    _ListItem(
                      icon: Icons.logout,
                      title: context.l10n.logout,
                      color: colors.textSecondary,
                      onTap: _showLogoutDialog,
                    ),
                  ],
                ),

                SizedBox(height: screenSize.height * 0.02),

                /// 🔹 Delete
                _buildSection(
                  colors: colors,
                  children: [
                    _ListItem(
                      icon: Icons.delete_outline,
                      title: context.l10n.deleteAccount,
                      color: AppColors.statusCritical,
                      onTap: _showDeleteDialog,
                    ),
                  ],
                ),

                const SizedBox(height: 100),
              ],
          ),
        ),
      ),
    );
  }

  Widget _buildDetailRow(
    IconData icon,
    String label,
    String value,
    AppThemeColors colors,
  ) {
    return Row(
      children: [
        Icon(icon, color: colors.accent, size: 20),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(color: colors.textMuted, fontSize: 11),
              ),
              const SizedBox(height: 2),
              Text(
                value,
                style: TextStyle(
                  color: colors.textPrimary,
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSection({
    String? title,
    required List<Widget> children,
    required AppThemeColors colors,
  }) {
    return Material(
      color: colors.surface,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        width: double.infinity,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: colors.border),
          boxShadow: [
            BoxShadow(
              color: colors.shadowColor,
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (title != null) ...[
            Text(
              title,
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.bold,
                color: colors.accent,
              ),
            ),
            const SizedBox(height: 6),
          ],
          ...children,
        ],
      ),
    ),
  );
}

  Widget _buildPremiumCard(AppThemeColors colors, ProfileModel? profile) {
    return _PremiumCard(
      colors: colors,
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const PremiumPlansScreen()),
        );
      },
    );
  }
}

class _ListItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String? subtitle;
  final IconData? trailing;
  final Color? color;
  final GestureTapCallback? onTap;

  const _ListItem({
    required this.icon,
    required this.title,
    this.subtitle,
    this.trailing,
    this.color,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final colors = context.themeColors;

    return Material(
      color: Colors.transparent,
      child: ListTile(
        dense: true,
        contentPadding: EdgeInsets.zero,
        leading: Icon(icon, size: 22, color: color ?? colors.textSecondary),
        title: Text(
          title,
          style: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w500,
            color: color ?? colors.textPrimary,
          ),
        ),
        subtitle: subtitle != null
            ? Text(
                subtitle!,
                style: TextStyle(fontSize: 12, color: colors.textMuted),
              )
            : null,
        trailing: trailing != null
            ? Icon(trailing, size: 14, color: colors.textMuted)
            : null,
        onTap: onTap,
      ),
    );
  }
}

class _PremiumCard extends StatelessWidget {
  final AppThemeColors colors;
  final VoidCallback onTap;

  const _PremiumCard({required this.colors, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(18),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: colors.surface,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: colors.accent.withOpacity(0.3)),
          boxShadow: [
            BoxShadow(
              color: colors.shadowColor,
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: colors.accentSubtle,
                shape: BoxShape.circle,
              ),
              child: Icon(
                Icons.workspace_premium,
                color: colors.accent,
                size: 24,
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Text(
                context.l10n.upgradeToPremium,
                style: TextStyle(
                  color: colors.textPrimary,
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
            const SizedBox(width: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: colors.accent,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                context.l10n.upgradeAction,
                style: TextStyle(
                  color: colors.onAccent,
                  fontWeight: FontWeight.bold,
                  fontSize: 11,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
