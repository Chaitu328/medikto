import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_app_check/firebase_app_check.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:medikto/firebase_options.dart';
import 'package:medikto/core/constants/app_themes.dart';
import 'package:medikto/core/localization/locale_provider.dart';
import 'package:medikto/core/theme/theme_provider.dart';
import 'package:medikto/core/network/notification_manager.dart';
import 'package:medikto/core/security/app_lock_wrapper.dart';
import 'package:medikto/l10n/app_localizations.dart';
import 'package:medikto/splash_screen.dart';

final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  try {
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
    await FirebaseAppCheck.instance.activate(
      androidProvider: kDebugMode ? AndroidProvider.debug : AndroidProvider.playIntegrity,
      appleProvider: kDebugMode ? AppleProvider.debug : AppleProvider.appAttest,
    );
  } catch (e) {
    debugPrint("Firebase SDK init failed: $e");
  }

  runApp(const ProviderScope(child: MyApp()));

  // Asynchronously initialize notification manager without blocking UI rendering
  NotificationManager().initialize();
}

class MyApp extends ConsumerWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final themeMode = ref.watch(themeNotifierProvider);
    final activeLocale = ref.watch(localeNotifierProvider);
    final isDark = themeMode == ThemeMode.dark;

    // Dynamically update System Chrome Overlay Style based on active theme
    SystemChrome.setSystemUIOverlayStyle(
      SystemUiOverlayStyle(
        statusBarColor: Colors.transparent,
        statusBarIconBrightness: isDark ? Brightness.light : Brightness.dark,
        statusBarBrightness: isDark ? Brightness.dark : Brightness.light,
        systemNavigationBarColor:
            isDark ? const Color(0xFF121212) : const Color(0xFFFFFFFF),
        systemNavigationBarIconBrightness:
            isDark ? Brightness.light : Brightness.dark,
      ),
    );

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Medikto',
      navigatorKey: navigatorKey,

      // Centralized Dark & Light Theme Configurations
      theme: AppThemes.lightTheme,
      darkTheme: AppThemes.darkTheme,
      themeMode: themeMode,

      // Multi-language support (English, Telugu, Hindi, Urdu)
      locale: activeLocale,
      supportedLocales: const [
        Locale('en'),
        Locale('te'),
        Locale('hi'),
        Locale('ur'),
      ],
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],

      builder: (context, child) => Directionality(
        textDirection: TextDirection.ltr,
        child: AppLockWrapper(
          navigatorKey: navigatorKey,
          child: child ?? const SizedBox.shrink(),
        ),
      ),

      home: const SplashScreen(),
    );
  }
}
