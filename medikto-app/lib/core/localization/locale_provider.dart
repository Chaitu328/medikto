import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:medikto/core/utils/storage_keys.dart';
import 'package:medikto/l10n/app_localizations.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AppLanguageOption {
  final String code;
  final String shortCode;
  final String nativeName;
  final String englishName;

  const AppLanguageOption({
    required this.code,
    required this.shortCode,
    required this.nativeName,
    required this.englishName,
  });
}

const List<AppLanguageOption> kSupportedAppLanguages = [
  AppLanguageOption(
    code: 'en',
    shortCode: 'EN',
    nativeName: 'English',
    englishName: 'English',
  ),
  AppLanguageOption(
    code: 'te',
    shortCode: 'తె',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
  ),
  AppLanguageOption(
    code: 'hi',
    shortCode: 'हिं',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
  ),
  AppLanguageOption(
    code: 'ur',
    shortCode: 'اردو',
    nativeName: 'اردو',
    englishName: 'Urdu',
  ),
];

AppLanguageOption getLanguageOption(String code) {
  return kSupportedAppLanguages.firstWhere(
    (lang) => lang.code == code,
    orElse: () => kSupportedAppLanguages.first,
  );
}

/// Riverpod Notifier that persists and updates the active app Locale.
class LocaleNotifier extends Notifier<Locale> {
  @override
  Locale build() {
    _loadLocaleFromPrefs();
    return const Locale('en');
  }

  Future<void> _loadLocaleFromPrefs() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedCode = prefs.getString(StorageKeys.appLocale);
      if (savedCode != null &&
          kSupportedAppLanguages.any((l) => l.code == savedCode)) {
        state = Locale(savedCode);
      }
    } catch (_) {
      state = const Locale('en');
    }
  }

  Future<void> setLocaleCode(String code) async {
    if (!kSupportedAppLanguages.any((l) => l.code == code)) return;
    state = Locale(code);
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(StorageKeys.appLocale, code);
    } catch (_) {}
  }
}

final localeNotifierProvider =
    NotifierProvider<LocaleNotifier, Locale>(LocaleNotifier.new);

extension AppLocalizationsContextX on BuildContext {
  AppLocalizations get l10n => AppLocalizations.of(this)!;
}
