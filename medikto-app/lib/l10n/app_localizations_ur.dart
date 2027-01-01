// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Urdu (`ur`).
class AppLocalizationsUr extends AppLocalizations {
  AppLocalizationsUr([String locale = 'ur']) : super(locale);

  @override
  String get appName => 'میڈکٹو';

  @override
  String get language => 'زبان';

  @override
  String get selectLanguage => 'زبان منتخب کریں';

  @override
  String get navHome => 'ہوم';

  @override
  String get navMedications => 'دوائیں';

  @override
  String get navVitals => 'وائٹلز';

  @override
  String get navProfile => 'پروفائل';

  @override
  String get goodMorning => 'صبح بخیر';

  @override
  String get goodAfternoon => 'سہ پہر بخیر';

  @override
  String get goodEvening => 'شام بخیر';

  @override
  String helloUser(String name) {
    return 'السلام علیکم، $name';
  }

  @override
  String get todaysSchedule => 'آج کا دواؤں کا شیڈول';

  @override
  String get nextDose => 'اگلی خوراک';

  @override
  String get noUpcomingDoses => 'آج کے لیے مزید کوئی خوراک نہیں ہے';

  @override
  String get allDosesCompleted => 'آج کی تمام خوراکیں مکمل ہو گئیں!';

  @override
  String get periodMorning => 'صبح';

  @override
  String get periodAfternoon => 'دوپہر';

  @override
  String get periodEvening => 'شام';

  @override
  String get periodNight => 'رات';

  @override
  String get statusTaken => 'لے لی';

  @override
  String get statusPending => 'باقی';

  @override
  String get statusMissed => 'چھوٹ گئی';

  @override
  String get statusCancelled => 'منسوخ';

  @override
  String get markTaken => 'لے لی نشان زد کریں';

  @override
  String get verifyWithSelfie => 'سیلفی سے تصدیق کریں';

  @override
  String get selfieVerified => 'سیلفی تصدیق شدہ';

  @override
  String get manualEntry => 'مینوئل';

  @override
  String get quickHealthLook => 'فوری صحت کا جائزہ';

  @override
  String get shareFullHealthPdf => 'مکمل صحت کا خلاصہ شیئر کریں (PDF)';

  @override
  String get shareFullHealthPdfSubtitle =>
      'دوائیں، تصدیقی ریکارڈ، وائٹلز اور رپورٹس ایک PIN محفوظ PDF میں';

  @override
  String get chooseSectionsToInclude => 'شامل کرنے کے لیے حصے منتخب کریں';

  @override
  String get includeMedications => 'دوائیں اور شیڈول';

  @override
  String get includeVerification => 'خوراک کی تصدیق کی تاریخ';

  @override
  String get includeSelfieThumbnails => 'سیلفی تصاویر شامل کریں';

  @override
  String get includeVitals => 'وائٹلز اور رجحانات';

  @override
  String get includeReports => 'میڈیکل رپورٹس اور نسخے';

  @override
  String get enterSecurityPin => 'سیکیورٹی PIN درج کریں';

  @override
  String get verifyPinAndShare => 'PIN تصدیق کریں اور PDF بنائیں';

  @override
  String get generatingPdf => 'صحت کا خلاصہ PDF تیار ہو رہا ہے...';

  @override
  String get cancel => 'منسوخ کریں';

  @override
  String get save => 'محفوظ کریں';

  @override
  String get confirm => 'تصدیق کریں';

  @override
  String get done => 'مکمل';

  @override
  String get retry => 'دوبارہ کوشش کریں';

  @override
  String get close => 'بند کریں';

  @override
  String get delete => 'حذف کریں';

  @override
  String get edit => 'ترمیم کریں';

  @override
  String get viewAll => 'سب دیکھیں';

  @override
  String get search => 'تلاش کریں';

  @override
  String get loading => 'لوڈ ہو رہا ہے...';

  @override
  String get noDataAvailable => 'کوئی ڈیٹا دستیاب نہیں';

  @override
  String get bloodPressure => 'بلڈ پریشر (BP)';

  @override
  String get bloodSugar => 'بلڈ شوگر';

  @override
  String get heartRate => 'دل کی دھڑکن';

  @override
  String get bodyTemperature => 'جسم کا درجہ حرارت';

  @override
  String get addBloodPressure => 'بلڈ پریشر (BP) درج کریں';

  @override
  String get addBloodSugar => 'بلڈ شوگر درج کریں';

  @override
  String get addHeartRate => 'دل کی دھڑکن درج کریں';

  @override
  String get addBodyTemperature => 'جسم کا درجہ حرارت درج کریں';

  @override
  String get systolic => 'سسٹولک (اوپری BP)';

  @override
  String get diastolic => 'ڈائیسٹولک (نچلا BP)';

  @override
  String get pulse => 'نبض (Pulse)';

  @override
  String get fasting => 'خالی پیٹ (Fasting)';

  @override
  String get postMeal => 'کھانے کے بعد';

  @override
  String get random => 'عام (Random)';

  @override
  String get vitalNormal => 'نارمل';

  @override
  String get vitalElevated => 'تھوڑا زیادہ';

  @override
  String get vitalHigh => 'زیادہ';

  @override
  String get vitalLow => 'کم';

  @override
  String get addMedication => 'دوا شامل کریں';

  @override
  String get myMedications => 'میری دوائیں';

  @override
  String get medicationName => 'دوا کا نام';

  @override
  String get dosage => 'خوراک (Dosage)';

  @override
  String get frequency => 'تعداد';

  @override
  String get beforeFood => 'کھانے سے پہلے';

  @override
  String get afterFood => 'کھانے کے بعد';

  @override
  String get withFood => 'کھانے کے ساتھ';

  @override
  String get adherenceRate => 'دوا کی پابندی کی شرح';

  @override
  String get activityHistory => 'سرگرمی کی تاریخ';

  @override
  String get healthRecords => 'صحت کے ریکارڈز';

  @override
  String get labReports => 'لیب رپورٹس';

  @override
  String get prescriptions => 'نسخے (Prescriptions)';

  @override
  String get vaccinations => 'ویکسینیشن ریکارڈز';

  @override
  String get addLabReport => 'لیب رپورٹ شامل کریں';

  @override
  String get addPrescription => 'نسخہ شامل کریں';

  @override
  String get addVaccination => 'ویکسینیشن شامل کریں';

  @override
  String get notifications => 'اطلاعات';

  @override
  String get noNotifications => 'ابھی کوئی اطلاع نہیں';

  @override
  String get profileSettings => 'پروفائل اور سیٹنگز';

  @override
  String get editProfile => 'پروفائل میں ترمیم کریں';

  @override
  String get connectedHospitals => 'ہسپتال کنکشنز';

  @override
  String get connectAHospital => 'ہسپتال سے منسلک ہوں';

  @override
  String get noConnectedHospitals => 'کوئی ہسپتال منسلک نہیں';

  @override
  String get disconnectHospital => 'ہسپتال کنکشن ختم کریں';

  @override
  String get manageCaretakers => 'خاندان اور دیکھ بھال کرنے والے';

  @override
  String get premiumPlan => 'پریمیم پلان';

  @override
  String get basicPlan => 'بیسک پلان';

  @override
  String get upgradeToPremium => 'پریمیم پر اپ گریڈ کریں';

  @override
  String get firstThreeMonthsFree => 'پہلے 3 ماہ مفت';

  @override
  String get darkMode => 'ڈارک موڈ';

  @override
  String get securityPin => 'سیکیورٹی PIN';

  @override
  String get changePin => 'PIN تبدیل کریں';

  @override
  String get changePassword => 'پاس ورڈ تبدیل کریں';

  @override
  String get helpAndFaq => 'مدد اور سوالات';

  @override
  String get contactSupport => 'سپورٹ سے رابطہ کریں';

  @override
  String get reportIssue => 'مسئلہ رپورٹ کریں';

  @override
  String get privacyPolicy => 'پرائیویسی پالیسی';

  @override
  String get termsAndConditions => 'شرائط و ضوابط';

  @override
  String get logout => 'لاگ آؤٹ';

  @override
  String get logoutConfirm => 'کیا آپ واقعی لاگ آؤٹ کرنا چاہتے ہیں؟';

  @override
  String get welcomeTitle => 'میڈکٹو میں خوش آمدید';

  @override
  String get welcomeSubtitle =>
      'آپ کے خاندان کے لیے اسمارٹ دوا یاد دہانیاں، وائٹلز ٹریکنگ اور ہسپتال کی دیکھ بھال۔';

  @override
  String get getStarted => 'شروع کریں';

  @override
  String get loginTitle => 'سائن ان';

  @override
  String get loginSubtitle => 'جاری رکھنے کے لیے اپنا موبائل نمبر درج کریں';

  @override
  String get phoneNumber => 'موبائل نمبر';

  @override
  String get sendOtp => 'OTP بھیجیں';

  @override
  String get verifyOtp => 'OTP تصدیق کریں';

  @override
  String get enterOtpSubtitle =>
      'اپنے موبائل پر بھیجا گیا 6 ہندسوں کا کوڈ درج کریں';

  @override
  String get resendOtp => 'OTP دوبارہ بھیجیں';

  @override
  String get createAccount => 'اکاؤنٹ بنائیں';

  @override
  String get fullName => 'پورا نام';

  @override
  String get emailAddress => 'ای میل ایڈریس';

  @override
  String get continueWithGoogle => 'Google کے ساتھ جاری رکھیں';

  @override
  String get enterPin => 'اپنا PIN درج کریں';

  @override
  String get setPin => 'سیکیورٹی PIN سیٹ کریں';

  @override
  String get confirmPin => 'سیکیورٹی PIN کی تصدیق کریں';

  @override
  String get incorrectPin => 'غلط PIN۔ براہ کرم دوبارہ کوشش کریں۔';

  @override
  String get dosageReminderNote =>
      'ہمیشہ اپنے ڈاکٹر کی تجویز کردہ خوراک اور وقت کی پابندی کریں۔';

  @override
  String get dashboardLabel => 'ڈیش بورڈ';

  @override
  String get readyForCheckup => 'کیا آپ اپنے ہیلتھ چیک اپ کے لیے تیار ہیں؟';

  @override
  String get guardianPortal => 'گارڈین پورٹل';

  @override
  String get medicationsRecord => 'دواؤں کا ریکارڈ';

  @override
  String get last7DaysPerformance => 'گزشتہ 7 دنوں کی کارکردگی';

  @override
  String get statusActive => 'فعال';

  @override
  String get monitoredPatient => 'زیرِ نگرانی مریض';

  @override
  String get noPatientsLinked =>
      'ابھی آپ کے اکاؤنٹ سے کوئی مریض منسلک نہیں ہے۔';

  @override
  String get goPremium => 'پریمیم حاصل کریں';

  @override
  String get unlockInsights =>
      'صحت کی معلومات، اسمارٹ الرٹس اور رپورٹس حاصل کریں';

  @override
  String get upgradeAction => 'اپ گریڈ';

  @override
  String get dateRange => 'تاریخ کی مدت';

  @override
  String get last7Days => 'گزشتہ 7 دن';

  @override
  String get last30Days => 'گزشتہ 30 دن';

  @override
  String get last90Days => 'گزشتہ 90 دن';

  @override
  String get allTime => 'مکمل وقت';

  @override
  String get customRange => 'حسبِ منشا';

  @override
  String get pdfMedicationsSubtitle =>
      'موجودہ اور پچھلی دوائیں، خوراک، اوقات اور ہدایات';

  @override
  String get pdfVerificationSubtitle =>
      'پابندی %، سیلفی تصدیق بمقابلہ مینوئل لاگ اور اوقات';

  @override
  String get pdfSelfieThumbnailsSubtitle =>
      'حالیہ 12 سیلفی تصاویر شامل کرتا ہے';

  @override
  String get pdfVitalsSubtitle =>
      'بلڈ پریشر (BP)، دل کی دھڑکن، شوگر اور درجہ حرارت';

  @override
  String get pdfReportsSubtitle => 'اپ لوڈ شدہ لیب رپورٹس، دستاویزات اور نسخے';

  @override
  String get quickAction => 'فوری عمل';

  @override
  String get addMedicationDesc =>
      'اپنی روزانہ کی دوائیں شامل کر کے اپنی صحت کا خیال رکھیں۔';

  @override
  String get reminderActionRequired => 'یاد دہانی: عمل درکار ہے';

  @override
  String get markAsTaken => 'لے لی نشان زد کریں';

  @override
  String get missedDose => 'چھوٹی ہوئی خوراک';

  @override
  String get medicineTaken => 'دوا لے لی گئی';

  @override
  String get failedToLoadSchedule => 'شیڈول لوڈ کرنے میں ناکامی';

  @override
  String get deleteMedicationTitle => 'دوا حذف کریں؟';

  @override
  String get deleteMedicationConfirm =>
      'کیا آپ واقعی یہ دوا حذف کرنا چاہتے ہیں؟';

  @override
  String get addShort => 'شامل کریں';

  @override
  String get medicalDocumentsHub => 'میڈیکل دستاویزات اور وائٹلز ہب';

  @override
  String get medicalDocumentsHubDesc =>
      'اپنی مکمل وائٹلز تاریخ، میڈیکل رپورٹس اور نسخے دیکھیں۔';

  @override
  String get openDocumentsHub => 'دستاویزات ہب کھولیں';

  @override
  String get notesOptional => 'نوٹس (اختیاری)';

  @override
  String get bpGuidance =>
      'نیچے اپنی سسٹولک اور ڈائیسٹولک بلڈ پریشر (BP) ریڈنگ درج کریں۔';

  @override
  String get sugarGuidance => 'اپنی گلوکوز ریڈنگ mg/dL میں درج کریں۔';

  @override
  String get heartRateGuidance => 'اپنی دل کی دھڑکن BPM میں درج کریں۔';

  @override
  String get temperatureGuidance => 'اپنے جسم کا درجہ حرارت °F میں درج کریں۔';

  @override
  String get membershipSection => 'رکنیت';

  @override
  String get subscriptionAndPlans => 'سبسکرپشن اور پلانز';

  @override
  String get settingsSection => 'سیٹنگز';

  @override
  String get accessSection => 'رسائی';

  @override
  String get appearance => 'تھیم (ظاہری شکل)';

  @override
  String get selectTheme => 'تھیم منتخب کریں';

  @override
  String get darkThemeDefault => 'ڈارک تھیم (ڈیفالٹ)';

  @override
  String get sleekDarkInterface => 'آرام دہ ڈارک انٹرفیس';

  @override
  String get lightTheme => 'لائٹ تھیم';

  @override
  String get crispLightInterface => 'واضح اور روشن انٹرفیس';

  @override
  String get disableNotificationsTitle => 'اطلاعات بند کریں؟';

  @override
  String get disableNotificationsDesc =>
      'بند کرنے سے دواؤں کی اہم یاد دہانیاں رک جائیں گی۔';

  @override
  String get keepEnabled => 'چالو رکھیں';

  @override
  String get turnOff => 'بند کریں';

  @override
  String get resetAppPin => 'ایپ PIN ری سیٹ کریں';

  @override
  String get resetAppPinDesc => 'SMS تصدیق کے ذریعے اپنا PIN ری سیٹ کریں';

  @override
  String get userQuery => 'صارف کی مدد';

  @override
  String get deleteAccount => 'اکاؤنٹ حذف کریں';

  @override
  String get deleteAccountWarning =>
      'یہ عمل مستقل ہے اور واپس نہیں ہو سکتا۔\n\nآپ کا تمام طبی ڈیٹا، پروفائل اور سبسکرپشن مستقل طور پر حذف ہو جائے گی۔';

  @override
  String get deletePermanently => 'مستقل طور پر حذف کریں';

  @override
  String get verifiedBadge => 'تصدیق شدہ';

  @override
  String get guardianAccountBadge => 'گارڈین اکاؤنٹ';

  @override
  String get noConnectedHospitalsDesc =>
      'آپ ابھی کسی ہسپتال سے منسلک نہیں ہیں۔ منسلک ہونے کے لیے نیچے بٹن سے ہسپتال منتخب کریں۔';

  @override
  String get revokeAccessTitle => 'رسائی ختم کریں؟';

  @override
  String get disconnectAction => 'منقطع کریں';

  @override
  String get markAllAsRead => 'سب کو پڑھا ہوا نشان زد کریں';
}
