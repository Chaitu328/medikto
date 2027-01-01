// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Hindi (`hi`).
class AppLocalizationsHi extends AppLocalizations {
  AppLocalizationsHi([String locale = 'hi']) : super(locale);

  @override
  String get appName => 'मेडिक्टो';

  @override
  String get language => 'भाषा';

  @override
  String get selectLanguage => 'भाषा चुनें';

  @override
  String get navHome => 'होम';

  @override
  String get navMedications => 'दवाइयाँ';

  @override
  String get navVitals => 'वाइटल्स';

  @override
  String get navProfile => 'प्रोफ़ाइल';

  @override
  String get goodMorning => 'सुप्रभात';

  @override
  String get goodAfternoon => 'नमस्कार';

  @override
  String get goodEvening => 'शुभ संध्या';

  @override
  String helloUser(String name) {
    return 'नमस्ते, $name';
  }

  @override
  String get todaysSchedule => 'आज की दवाइयों का समय';

  @override
  String get nextDose => 'अगली खुराक';

  @override
  String get noUpcomingDoses => 'आज के लिए कोई अगली खुराक नहीं है';

  @override
  String get allDosesCompleted => 'आज की सभी खुराक पूरी हो गईं!';

  @override
  String get periodMorning => 'सुबह';

  @override
  String get periodAfternoon => 'दोपहर';

  @override
  String get periodEvening => 'शाम';

  @override
  String get periodNight => 'रात';

  @override
  String get statusTaken => 'ली गई';

  @override
  String get statusPending => 'बाकी';

  @override
  String get statusMissed => 'छूटी हुई';

  @override
  String get statusCancelled => 'रद्द';

  @override
  String get markTaken => 'ली गई चिह्नित करें';

  @override
  String get verifyWithSelfie => 'सेल्फी से सत्यापित करें';

  @override
  String get selfieVerified => 'सेल्फी सत्यापित';

  @override
  String get manualEntry => 'मैनुअल';

  @override
  String get quickHealthLook => 'त्वरित स्वास्थ्य अवलोकन';

  @override
  String get shareFullHealthPdf => 'संपूर्ण स्वास्थ्य सारांश शेयर करें (PDF)';

  @override
  String get shareFullHealthPdfSubtitle =>
      'दवाइयाँ, सत्यापन लॉग, वाइटल्स और रिपोर्ट्स एक PIN-सुरक्षित PDF में';

  @override
  String get chooseSectionsToInclude => 'शामिल करने के लिए अनुभाग चुनें';

  @override
  String get includeMedications => 'दवाइयाँ और समय-सारणी';

  @override
  String get includeVerification => 'खुराक सत्यापन इतिहास';

  @override
  String get includeSelfieThumbnails => 'सेल्फी फ़ोटो शामिल करें';

  @override
  String get includeVitals => 'वाइटल्स और रुझान';

  @override
  String get includeReports => 'मेडिकल रिपोर्ट्स और पर्चे';

  @override
  String get enterSecurityPin => 'सुरक्षा PIN दर्ज करें';

  @override
  String get verifyPinAndShare => 'PIN सत्यापित करें और PDF बनाएँ';

  @override
  String get generatingPdf => 'स्वास्थ्य सारांश PDF तैयार हो रहा है...';

  @override
  String get cancel => 'रद्द करें';

  @override
  String get save => 'सहेजें';

  @override
  String get confirm => 'पुष्टि करें';

  @override
  String get done => 'पूर्ण';

  @override
  String get retry => 'पुनः प्रयास करें';

  @override
  String get close => 'बंद करें';

  @override
  String get delete => 'हटाएँ';

  @override
  String get edit => 'संपादित करें';

  @override
  String get viewAll => 'सभी देखें';

  @override
  String get search => 'खोजें';

  @override
  String get loading => 'लोड हो रहा है...';

  @override
  String get noDataAvailable => 'कोई डेटा उपलब्ध नहीं है';

  @override
  String get bloodPressure => 'रक्तचाप (BP)';

  @override
  String get bloodSugar => 'ब्लड शुगर';

  @override
  String get heartRate => 'हृदय गति (Heart Rate)';

  @override
  String get bodyTemperature => 'शरीर का तापमान';

  @override
  String get addBloodPressure => 'रक्तचाप (BP) दर्ज करें';

  @override
  String get addBloodSugar => 'ब्लड शुगर दर्ज करें';

  @override
  String get addHeartRate => 'हृदय गति दर्ज करें';

  @override
  String get addBodyTemperature => 'शरीर का तापमान दर्ज करें';

  @override
  String get systolic => 'सिस्टोलिक (ऊपरी BP)';

  @override
  String get diastolic => 'डायस्टोलिक (निचला BP)';

  @override
  String get pulse => 'नाड़ी (Pulse)';

  @override
  String get fasting => 'खाली पेट (Fasting)';

  @override
  String get postMeal => 'भोजन के बाद';

  @override
  String get random => 'सामान्य (Random)';

  @override
  String get vitalNormal => 'सामान्य';

  @override
  String get vitalElevated => 'थोड़ा अधिक';

  @override
  String get vitalHigh => 'अधिक';

  @override
  String get vitalLow => 'कम';

  @override
  String get addMedication => 'दवाई जोड़ें';

  @override
  String get myMedications => 'मेरी दवाइयाँ';

  @override
  String get medicationName => 'दवाई का नाम';

  @override
  String get dosage => 'खुराक (Dosage)';

  @override
  String get frequency => 'आवृत्ति';

  @override
  String get beforeFood => 'भोजन से पहले';

  @override
  String get afterFood => 'भोजन के बाद';

  @override
  String get withFood => 'भोजन के साथ';

  @override
  String get adherenceRate => 'दवाई नियमितता दर';

  @override
  String get activityHistory => 'गतिविधि इतिहास';

  @override
  String get healthRecords => 'स्वास्थ्य रिकॉर्ड';

  @override
  String get labReports => 'लैब रिपोर्ट्स';

  @override
  String get prescriptions => 'पर्चे (Prescriptions)';

  @override
  String get vaccinations => 'टीकाकरण रिकॉर्ड';

  @override
  String get addLabReport => 'लैब रिपोर्ट जोड़ें';

  @override
  String get addPrescription => 'पर्चा जोड़ें';

  @override
  String get addVaccination => 'टीकाकरण जोड़ें';

  @override
  String get notifications => 'सूचनाएँ';

  @override
  String get noNotifications => 'अभी कोई सूचना नहीं है';

  @override
  String get profileSettings => 'प्रोफ़ाइल और सेटिंग्स';

  @override
  String get editProfile => 'प्रोफ़ाइल संपादित करें';

  @override
  String get connectedHospitals => 'अस्पताल कनेक्शन';

  @override
  String get connectAHospital => 'अस्पताल से जुड़ें';

  @override
  String get noConnectedHospitals => 'कोई जुड़ा हुआ अस्पताल नहीं';

  @override
  String get disconnectHospital => 'अस्पताल कनेक्शन हटाएँ';

  @override
  String get manageCaretakers => 'परिवार और देखभालकर्ता';

  @override
  String get premiumPlan => 'प्रीमियम प्लान';

  @override
  String get basicPlan => 'बेसिक प्लान';

  @override
  String get upgradeToPremium => 'प्रीमियम में अपग्रेड करें';

  @override
  String get firstThreeMonthsFree => 'पहले 3 महीने निःशुल्क';

  @override
  String get darkMode => 'डार्क मोड';

  @override
  String get securityPin => 'सुरक्षा PIN';

  @override
  String get changePin => 'PIN बदलें';

  @override
  String get changePassword => 'पासवर्ड बदलें';

  @override
  String get helpAndFaq => 'सहायता और प्रश्न';

  @override
  String get contactSupport => 'सपोर्ट से संपर्क करें';

  @override
  String get reportIssue => 'समस्या की रिपोर्ट करें';

  @override
  String get privacyPolicy => 'गोपनीयता नीति';

  @override
  String get termsAndConditions => 'नियम और शर्तें';

  @override
  String get logout => 'लॉग आउट';

  @override
  String get logoutConfirm => 'क्या आप वाकई लॉग आउट करना चाहते हैं?';

  @override
  String get welcomeTitle => 'मेडिक्टो में आपका स्वागत है';

  @override
  String get welcomeSubtitle =>
      'आपके परिवार के लिए स्मार्ट दवाई रिमाइंडर, वाइटल्स ट्रैकिंग और अस्पताल देखभाल।';

  @override
  String get getStarted => 'शुरू करें';

  @override
  String get loginTitle => 'साइन इन करें';

  @override
  String get loginSubtitle => 'जारी रखने के लिए अपना मोबाइल नंबर दर्ज करें';

  @override
  String get phoneNumber => 'मोबाइल नंबर';

  @override
  String get sendOtp => 'OTP भेजें';

  @override
  String get verifyOtp => 'OTP सत्यापित करें';

  @override
  String get enterOtpSubtitle =>
      'आपके मोबाइल पर भेजा गया 6 अंकों का कोड दर्ज करें';

  @override
  String get resendOtp => 'OTP पुनः भेजें';

  @override
  String get createAccount => 'खाता बनाएँ';

  @override
  String get fullName => 'पूरा नाम';

  @override
  String get emailAddress => 'ईमेल पता';

  @override
  String get continueWithGoogle => 'Google के साथ जारी रखें';

  @override
  String get enterPin => 'अपना PIN दर्ज करें';

  @override
  String get setPin => 'सुरक्षा PIN सेट करें';

  @override
  String get confirmPin => 'सुरक्षा PIN की पुष्टि करें';

  @override
  String get incorrectPin => 'गलत PIN। कृपया पुनः प्रयास करें।';

  @override
  String get dosageReminderNote =>
      'हमेशा अपने डॉक्टर द्वारा निर्धारित खुराक और समय का पालन करें।';

  @override
  String get dashboardLabel => 'डैशबोर्ड';

  @override
  String get readyForCheckup => 'क्या आप अपने स्वास्थ्य जांच के लिए तैयार हैं?';

  @override
  String get guardianPortal => 'गार्जियन पोर्टल';

  @override
  String get medicationsRecord => 'दवाइयों का रिकॉर्ड';

  @override
  String get last7DaysPerformance => 'पिछले 7 दिनों का प्रदर्शन';

  @override
  String get statusActive => 'सक्रिय';

  @override
  String get monitoredPatient => 'निगरानी में रोगी';

  @override
  String get noPatientsLinked => 'आपके खाते से अभी कोई रोगी जुड़ा नहीं है।';

  @override
  String get goPremium => 'प्रीमियम लें';

  @override
  String get unlockInsights =>
      'स्वास्थ्य विश्लेषण, स्मार्ट अलर्ट और रिपोर्ट्स पाएं';

  @override
  String get upgradeAction => 'अपग्रेड';

  @override
  String get dateRange => 'तिथि अवधि';

  @override
  String get last7Days => 'पिछले 7 दिन';

  @override
  String get last30Days => 'पिछले 30 दिन';

  @override
  String get last90Days => 'पिछले 90 दिन';

  @override
  String get allTime => 'सभी समय';

  @override
  String get customRange => 'कस्टम';

  @override
  String get pdfMedicationsSubtitle =>
      'सक्रिय और पिछली दवाइयाँ, खुराक, समय और निर्देश';

  @override
  String get pdfVerificationSubtitle =>
      'नियमितता %, सेल्फी सत्यापित बनाम मैनुअल लॉग और समय';

  @override
  String get pdfSelfieThumbnailsSubtitle =>
      'अधिकतम 12 हाल की सेल्फी फ़ोटो शामिल करता है';

  @override
  String get pdfVitalsSubtitle => 'रक्तचाप (BP), हृदय गति, ब्लड शुगर और तापमान';

  @override
  String get pdfReportsSubtitle =>
      'अपलोड की गई लैब रिपोर्ट्स, दस्तावेज़ और पर्चे';

  @override
  String get quickAction => 'त्वरित कार्य';

  @override
  String get addMedicationDesc =>
      'अपनी दैनिक दवाइयों को जोड़कर अपने स्वास्थ्य का सही ध्यान रखें।';

  @override
  String get reminderActionRequired => 'रिमाइंडर: कार्रवाई आवश्यक';

  @override
  String get markAsTaken => 'ली गई चिह्नित करें';

  @override
  String get missedDose => 'छूटी हुई खुराक';

  @override
  String get medicineTaken => 'दवाई ली गई';

  @override
  String get failedToLoadSchedule => 'समय-सारणी लोड करने में विफल';

  @override
  String get deleteMedicationTitle => 'दवाई हटाएँ?';

  @override
  String get deleteMedicationConfirm =>
      'क्या आप वाकई इस दवाई को हटाना चाहते हैं?';

  @override
  String get addShort => 'जोड़ें';

  @override
  String get medicalDocumentsHub => 'मेडिकल दस्तावेज़ और वाइटल्स हब';

  @override
  String get medicalDocumentsHubDesc =>
      'अपना पूरा वाइटल्स इतिहास, मेडिकल रिपोर्ट्स और पर्चे देखें।';

  @override
  String get openDocumentsHub => 'दस्तावेज़ हब खोलें';

  @override
  String get notesOptional => 'नोट्स (वैकल्पिक)';

  @override
  String get bpGuidance =>
      'नीचे अपनी सिस्टोलिक और डायस्टोलिक रक्तचाप (BP) रीडिंग दर्ज करें।';

  @override
  String get sugarGuidance => 'अपनी ग्लूकोज़ रीडिंग mg/dL में दर्ज करें।';

  @override
  String get heartRateGuidance => 'अपनी हृदय गति BPM में दर्ज करें।';

  @override
  String get temperatureGuidance => 'अपना शरीर का तापमान °F में दर्ज करें।';

  @override
  String get membershipSection => 'सदस्यता';

  @override
  String get subscriptionAndPlans => 'सदस्यता और प्लान';

  @override
  String get settingsSection => 'सेटिंग्स';

  @override
  String get accessSection => 'एक्सेस';

  @override
  String get appearance => 'थीम (दिखावट)';

  @override
  String get selectTheme => 'थीम चुनें';

  @override
  String get darkThemeDefault => 'डार्क थीम (डिफ़ॉल्ट)';

  @override
  String get sleekDarkInterface => 'आरामदायक डार्क इंटरफ़ेस';

  @override
  String get lightTheme => 'लाइट थीम';

  @override
  String get crispLightInterface => 'स्पष्ट और चमकदार लाइट इंटरफ़ेस';

  @override
  String get disableNotificationsTitle => 'सूचनाएँ बंद करें?';

  @override
  String get disableNotificationsDesc =>
      'बंद करने पर दवाइयों के महत्वपूर्ण रिमाइंडर नहीं मिलेंगे।';

  @override
  String get keepEnabled => 'चालू रखें';

  @override
  String get turnOff => 'बंद करें';

  @override
  String get resetAppPin => 'ऐप PIN रीसेट करें';

  @override
  String get resetAppPinDesc => 'SMS सत्यापन द्वारा अपना PIN रीसेट करें';

  @override
  String get userQuery => 'उपयोगकर्ता सहायता';

  @override
  String get deleteAccount => 'खाता हटाएँ';

  @override
  String get deleteAccountWarning =>
      'यह क्रिया स्थायी है और इसे वापस नहीं किया जा सकता।\n\nआपका सारा मेडिकल डेटा, प्रोफ़ाइल और सदस्यता स्थायी रूप से हट जाएगी।';

  @override
  String get deletePermanently => 'स्थायी रूप से हटाएँ';

  @override
  String get verifiedBadge => 'सत्यापित';

  @override
  String get guardianAccountBadge => 'गार्जियन खाता';

  @override
  String get noConnectedHospitalsDesc =>
      'आप अभी किसी अस्पताल से नहीं जुड़े हैं। जुड़ने के लिए नीचे दिए गए बटन से अस्पताल चुनें।';

  @override
  String get revokeAccessTitle => 'एक्सेस हटाएँ?';

  @override
  String get disconnectAction => 'डिस्कनेक्ट करें';

  @override
  String get markAllAsRead => 'सभी को पढ़ा हुआ चिह्नित करें';
}
