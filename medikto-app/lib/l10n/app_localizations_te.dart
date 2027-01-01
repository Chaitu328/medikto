// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Telugu (`te`).
class AppLocalizationsTe extends AppLocalizations {
  AppLocalizationsTe([String locale = 'te']) : super(locale);

  @override
  String get appName => 'మెడిక్టో';

  @override
  String get language => 'భాష';

  @override
  String get selectLanguage => 'భాషను ఎంచుకోండి';

  @override
  String get navHome => 'హోమ్';

  @override
  String get navMedications => 'మందులు';

  @override
  String get navVitals => 'వైటల్స్';

  @override
  String get navProfile => 'ప్రొఫైల్';

  @override
  String get goodMorning => 'శుభోదయం';

  @override
  String get goodAfternoon => 'శుభ మధ్యాహ్నం';

  @override
  String get goodEvening => 'శుభ సాయంత్రం';

  @override
  String helloUser(String name) {
    return 'నమస్కారం, $name';
  }

  @override
  String get todaysSchedule => 'ఈరోజు మందుల షెడ్యూల్';

  @override
  String get nextDose => 'తదుపరి డోస్';

  @override
  String get noUpcomingDoses => 'ఈరోజు తదుపరి డోసులు లేవు';

  @override
  String get allDosesCompleted => 'ఈరోజు అన్ని మందుల డోసులు పూర్తయ్యాయి!';

  @override
  String get periodMorning => 'ఉదయం';

  @override
  String get periodAfternoon => 'మధ్యాహ్నం';

  @override
  String get periodEvening => 'సాయంత్రం';

  @override
  String get periodNight => 'రాత్రి';

  @override
  String get statusTaken => 'తీసుకున్నారు';

  @override
  String get statusPending => 'పెండింగ్';

  @override
  String get statusMissed => 'తప్పిపోయింది';

  @override
  String get statusCancelled => 'రద్దు చేయబడింది';

  @override
  String get markTaken => 'తీసుకున్నట్లు గుర్తించండి';

  @override
  String get verifyWithSelfie => 'సెల్ఫీతో నిర్ధారించండి';

  @override
  String get selfieVerified => 'సెల్ఫీ నిర్ధారించబడింది';

  @override
  String get manualEntry => 'మాన్యువల్';

  @override
  String get quickHealthLook => 'త్వరిత ఆరోగ్య సమాచారం';

  @override
  String get shareFullHealthPdf => 'పూర్తి ఆరోగ్య సారాంశం షేర్ చేయండి (PDF)';

  @override
  String get shareFullHealthPdfSubtitle =>
      'మందులు, నిర్ధారణ వివరాలు, వైటల్స్ & రిపోర్టులు ఒకే PIN-సురక్షిత PDF లో';

  @override
  String get chooseSectionsToInclude => 'చేర్చవలసిన విభాగాలను ఎంచుకోండి';

  @override
  String get includeMedications => 'మందులు & షెడ్యూల్';

  @override
  String get includeVerification => 'డోస్ నిర్ధారణ చరిత్ర';

  @override
  String get includeSelfieThumbnails => 'సెల్ఫీ ఫోటోలను చేర్చండి';

  @override
  String get includeVitals => 'వైటల్స్ & ట్రెండ్స్';

  @override
  String get includeReports => 'మెడికల్ రిపోర్టులు & ప్రిస్క్రిప్షన్లు';

  @override
  String get enterSecurityPin => 'సెక్యూరిటీ PIN నమోదు చేయండి';

  @override
  String get verifyPinAndShare => 'PIN నిర్ధారించి PDF రూపొందించండి';

  @override
  String get generatingPdf => 'ఆరోగ్య సారాంశం PDF రూపొందించబడుతోంది...';

  @override
  String get cancel => 'రద్దు';

  @override
  String get save => 'సేవ్ చేయండి';

  @override
  String get confirm => 'నిర్ధారించండి';

  @override
  String get done => 'పూర్తయింది';

  @override
  String get retry => 'మళ్లీ ప్రయత్నించండి';

  @override
  String get close => 'మూసివేయండి';

  @override
  String get delete => 'తొలగించండి';

  @override
  String get edit => 'మార్చండి';

  @override
  String get viewAll => 'అన్నీ చూడండి';

  @override
  String get search => 'వెతకండి';

  @override
  String get loading => 'లోడ్ అవుతోంది...';

  @override
  String get noDataAvailable => 'సమాచారం అందుబాటులో లేదు';

  @override
  String get bloodPressure => 'రక్తపోటు (BP)';

  @override
  String get bloodSugar => 'రక్తంలో షుగర్ స్థాయి';

  @override
  String get heartRate => 'హృదయ స్పందన రేటు';

  @override
  String get bodyTemperature => 'శరీర ఉష్ణోగ్రత';

  @override
  String get addBloodPressure => 'రక్తపోటు (BP) నమోదు చేయండి';

  @override
  String get addBloodSugar => 'షుగర్ స్థాయి నమోదు చేయండి';

  @override
  String get addHeartRate => 'హృదయ స్పందన నమోదు చేయండి';

  @override
  String get addBodyTemperature => 'శరీర ఉష్ణోగ్రత నమోదు చేయండి';

  @override
  String get systolic => 'సిస్టోలిక్ (ఎగువ BP)';

  @override
  String get diastolic => 'డయాస్టోలిక్ (దిగువ BP)';

  @override
  String get pulse => 'నాడి (Pulse)';

  @override
  String get fasting => 'ఉపవాసం (Fasting)';

  @override
  String get postMeal => 'భోజనం తర్వాత';

  @override
  String get random => 'సాధారణ (Random)';

  @override
  String get vitalNormal => 'సాధారణం';

  @override
  String get vitalElevated => 'కొంచెం ఎక్కువ';

  @override
  String get vitalHigh => 'ఎక్కువ';

  @override
  String get vitalLow => 'తక్కువ';

  @override
  String get addMedication => 'మందు జోడించండి';

  @override
  String get myMedications => 'నా మందులు';

  @override
  String get medicationName => 'మందు పేరు';

  @override
  String get dosage => 'మోతాదు (Dosage)';

  @override
  String get frequency => 'ఎన్ని సార్లు';

  @override
  String get beforeFood => 'భోజనానికి ముందు';

  @override
  String get afterFood => 'భోజనం తర్వాత';

  @override
  String get withFood => 'భోజనంతో పాటు';

  @override
  String get adherenceRate => 'మందుల క్రమబద్ధత రేటు';

  @override
  String get activityHistory => 'కార్యాచరణ చరిత్ర';

  @override
  String get healthRecords => 'ఆరోగ్య రికార్డులు';

  @override
  String get labReports => 'ల్యాబ్ రిపోర్టులు';

  @override
  String get prescriptions => 'ప్రిస్క్రిప్షన్లు';

  @override
  String get vaccinations => 'టీకా రిపోర్టులు';

  @override
  String get addLabReport => 'ల్యాబ్ రిపోర్టు జోడించండి';

  @override
  String get addPrescription => 'ప్రిస్క్రిప్షన్ జోడించండి';

  @override
  String get addVaccination => 'టీకా రిపోర్టు జోడించండి';

  @override
  String get notifications => 'నోటిఫికేషన్లు';

  @override
  String get noNotifications => 'ఇంకా నోటిఫికేషన్లు లేవు';

  @override
  String get profileSettings => 'ప్రొఫైల్ & సెట్టింగ్స్';

  @override
  String get editProfile => 'ప్రొఫైల్ మార్చండి';

  @override
  String get connectedHospitals => 'ఆసుపత్రి కనెక్షన్లు';

  @override
  String get connectAHospital => 'ఆసుపత్రిని కనెక్ట్ చేయండి';

  @override
  String get noConnectedHospitals => 'కనెక్ట్ అయిన ఆసుపత్రులు లేవు';

  @override
  String get disconnectHospital => 'ఆసుపత్రి కనెక్షన్ తొలగించండి';

  @override
  String get manageCaretakers => 'కుటుంబం & సంరక్షకులు';

  @override
  String get premiumPlan => 'ప్రీమియం ప్లాన్';

  @override
  String get basicPlan => 'బేసిక్ ప్లాన్';

  @override
  String get upgradeToPremium => 'ప్రీమియంకు అప్‌గ్రేడ్ చేయండి';

  @override
  String get firstThreeMonthsFree => 'మొదటి 3 నెలలు ఉచితం';

  @override
  String get darkMode => 'డార్క్ మోడ్';

  @override
  String get securityPin => 'సెక్యూరిటీ PIN';

  @override
  String get changePin => 'PIN మార్చండి';

  @override
  String get changePassword => 'పాస్‌వర్డ్ మార్చండి';

  @override
  String get helpAndFaq => 'సహాయం & ప్రశ్నలు';

  @override
  String get contactSupport => 'సపోర్ట్‌ను సంప్రదించండి';

  @override
  String get reportIssue => 'సమస్యను నివేదించండి';

  @override
  String get privacyPolicy => 'గోప్యతా విధానం';

  @override
  String get termsAndConditions => 'నియమాలు & షరతులు';

  @override
  String get logout => 'లాగ్ అవుట్';

  @override
  String get logoutConfirm => 'మీరు ఖచ్చితంగా లాగ్ అవుట్ చేయాలనుకుంటున్నారా?';

  @override
  String get welcomeTitle => 'మెడిక్టోకు స్వాగతం';

  @override
  String get welcomeSubtitle =>
      'మీ కుటుంబం కోసం స్మార్ట్ మందుల రిమైండర్లు, వైటల్స్ ట్రాకింగ్ మరియు ఆసుపత్రి సంరక్షణ.';

  @override
  String get getStarted => 'ప్రారంభించండి';

  @override
  String get loginTitle => 'సైన్ ఇన్';

  @override
  String get loginSubtitle => 'కొనసాగడానికి మీ మొబైల్ నంబర్ నమోదు చేయండి';

  @override
  String get phoneNumber => 'మొబైల్ నంబర్';

  @override
  String get sendOtp => 'OTP పంపండి';

  @override
  String get verifyOtp => 'OTP నిర్ధారించండి';

  @override
  String get enterOtpSubtitle => 'మీ మొబైల్‌కు పంపిన 6 అంకెల కోడ్ నమోదు చేయండి';

  @override
  String get resendOtp => 'OTP మళ్లీ పంపండి';

  @override
  String get createAccount => 'ఖాతా సృష్టించండి';

  @override
  String get fullName => 'పూర్తి పేరు';

  @override
  String get emailAddress => 'ఇమెయిల్ చిరునామా';

  @override
  String get continueWithGoogle => 'Google తో కొనసాగండి';

  @override
  String get enterPin => 'మీ PIN నమోదు చేయండి';

  @override
  String get setPin => 'సెక్యూరిటీ PIN సెట్ చేయండి';

  @override
  String get confirmPin => 'సెక్యూరిటీ PIN నిర్ధారించండి';

  @override
  String get incorrectPin => 'తప్పు PIN. దయచేసి మళ్లీ ప్రయత్నించండి.';

  @override
  String get dosageReminderNote =>
      'ఎల్లప్పుడూ మీ డాక్టర్ సూచించిన మోతాదు మరియు సమయాన్ని పాటించండి.';

  @override
  String get dashboardLabel => 'డాష్‌బోర్డ్';

  @override
  String get readyForCheckup => 'మీ ఆరోగ్య పరీక్షకు సిద్ధంగా ఉన్నారా?';

  @override
  String get guardianPortal => 'గార్డియన్ పోర్టల్';

  @override
  String get medicationsRecord => 'మందుల రికార్డు';

  @override
  String get last7DaysPerformance => 'గత 7 రోజుల పనితీరు';

  @override
  String get statusActive => 'యాక్టివ్';

  @override
  String get monitoredPatient => 'పర్యవేక్షించబడుతున్న రోగి';

  @override
  String get noPatientsLinked => 'మీ ఖాతాకు ఇంకా ఏ రోగులు కనెక్ట్ కాలేదు.';

  @override
  String get goPremium => 'ప్రీమియం తీసుకోండి';

  @override
  String get unlockInsights =>
      'విశ్లేషణలు, స్మార్ట్ అలర్ట్‌లు & రిపోర్టులను పొందండి';

  @override
  String get upgradeAction => 'అప్‌గ్రేడ్';

  @override
  String get dateRange => 'తేదీ వ్యవధి';

  @override
  String get last7Days => 'గత 7 రోజులు';

  @override
  String get last30Days => 'గత 30 రోజులు';

  @override
  String get last90Days => 'గత 90 రోజులు';

  @override
  String get allTime => 'మొత్తం సమయం';

  @override
  String get customRange => 'కస్టమ్';

  @override
  String get pdfMedicationsSubtitle =>
      'ప్రస్తుత & పాత మందులు, మోతాదు, సమయాలు & సూచనలు';

  @override
  String get pdfVerificationSubtitle =>
      'క్రమబద్ధత %, సెల్ఫీ నిర్ధారణ vs మాన్యువల్ లాగ్ & సమయాలు';

  @override
  String get pdfSelfieThumbnailsSubtitle =>
      'గరిష్టంగా 12 ఇటీవలి సెల్ఫీ ఫోటోలను చేర్చుతుంది';

  @override
  String get pdfVitalsSubtitle =>
      'రక్తపోటు (BP), హృదయ స్పందన, షుగర్ & శరీర ఉష్ణోగ్రత';

  @override
  String get pdfReportsSubtitle =>
      'అప్‌లోడ్ చేసిన ల్యాబ్ రిపోర్టులు, పత్రాలు & ప్రిస్క్రిప్షన్లు';

  @override
  String get quickAction => 'త్వరిత చర్య';

  @override
  String get addMedicationDesc =>
      'మీ రోజువారీ మందులను జోడించి మీ ఆరోగ్యాన్ని క్రమబద్ధంగా పర్యవేక్షించండి.';

  @override
  String get reminderActionRequired => 'రిమైండర్: చర్య అవసరం';

  @override
  String get markAsTaken => 'తీసుకున్నట్లు గుర్తించండి';

  @override
  String get missedDose => 'తప్పిపోయిన డోస్';

  @override
  String get medicineTaken => 'మందు తీసుకున్నారు';

  @override
  String get failedToLoadSchedule => 'షెడ్యూల్ లోడ్ చేయడం విఫలమైంది';

  @override
  String get deleteMedicationTitle => 'మందును తొలగించాలా?';

  @override
  String get deleteMedicationConfirm =>
      'మీరు ఈ మందును ఖచ్చితంగా తొలగించాలనుకుంటున్నారా?';

  @override
  String get addShort => 'జోడించు';

  @override
  String get medicalDocumentsHub => 'మెడికల్ డాక్యుమెంట్స్ & వైటల్స్ హబ్';

  @override
  String get medicalDocumentsHubDesc =>
      'మీ పూర్తి వైటల్స్ చరిత్ర, మెడికల్ రిపోర్టులు & ప్రిస్క్రిప్షన్లను చూడండి.';

  @override
  String get openDocumentsHub => 'డాక్యుమెంట్స్ హబ్ తెరవండి';

  @override
  String get notesOptional => 'గమనికలు (ఐచ్ఛికం)';

  @override
  String get bpGuidance =>
      'క్రింద మీ సిస్టోలిక్ మరియు డయాస్టోలిక్ రక్తపోటు (BP) రీడింగ్‌లను నమోదు చేయండి.';

  @override
  String get sugarGuidance => 'మీ గ్లూకోజ్ రీడింగ్‌ను mg/dL లో నమోదు చేయండి.';

  @override
  String get heartRateGuidance => 'మీ హృదయ స్పందన రేటును BPM లో నమోదు చేయండి.';

  @override
  String get temperatureGuidance => 'మీ శరీర ఉష్ణోగ్రతను °F లో నమోదు చేయండి.';

  @override
  String get membershipSection => 'సభ్యత్వం';

  @override
  String get subscriptionAndPlans => 'సబ్‌స్క్రిప్షన్ & ప్లాన్‌లు';

  @override
  String get settingsSection => 'సెట్టింగ్స్';

  @override
  String get accessSection => 'యాక్సెస్';

  @override
  String get appearance => 'రూపం (థీమ్)';

  @override
  String get selectTheme => 'థీమ్‌ను ఎంచుకోండి';

  @override
  String get darkThemeDefault => 'డార్క్ థీమ్ (డిఫాల్ట్)';

  @override
  String get sleekDarkInterface => 'చీకటి నేపథ్య ఇంటర్‌ఫేస్';

  @override
  String get lightTheme => 'లైట్ థీమ్';

  @override
  String get crispLightInterface => 'స్పష్టమైన కాంతి ఇంటర్‌ఫేస్';

  @override
  String get disableNotificationsTitle => 'నోటిఫికేషన్లు ఆపివేయాలా?';

  @override
  String get disableNotificationsDesc =>
      'ఆపివేస్తే మందుల ముఖ్యమైన రిమైండర్ నోటిఫికేషన్లు ఆగిపోతాయి.';

  @override
  String get keepEnabled => 'ఆన్‌లో ఉంచండి';

  @override
  String get turnOff => 'ఆపివేయండి';

  @override
  String get resetAppPin => 'యాప్ PIN రీసెట్ చేయండి';

  @override
  String get resetAppPinDesc => 'SMS నిర్ధారణ ద్వారా మీ PIN ను రీసెట్ చేయండి';

  @override
  String get userQuery => 'వినియోగదారు సందేహం';

  @override
  String get deleteAccount => 'ఖాతాను తొలగించండి';

  @override
  String get deleteAccountWarning =>
      'ఈ చర్య శాశ్వతమైనది మరియు తిరిగి పొందలేము.\n\nమీ వైద్య డేటా, ప్రొఫైల్ మరియు సబ్‌స్క్రిప్షన్లు అన్నీ శాశ్వతంగా తొలగించబడతాయి.';

  @override
  String get deletePermanently => 'శాశ్వతంగా తొలగించండి';

  @override
  String get verifiedBadge => 'నిర్ధారించబడింది';

  @override
  String get guardianAccountBadge => 'గార్డియన్ ఖాతా';

  @override
  String get noConnectedHospitalsDesc =>
      'మీరు ఇంకా ఏ ఆసుపత్రితో కనెక్ట్ కాలేదు. కనెక్ట్ అవ్వడానికి క్రింది బటన్ ద్వారా ఆసుపత్రిని ఎంచుకోండి.';

  @override
  String get revokeAccessTitle => 'యాక్సెస్ తొలగించాలా?';

  @override
  String get disconnectAction => 'డిస్‌కనెక్ట్ చేయండి';

  @override
  String get markAllAsRead => 'అన్నీ చదివినట్లు గుర్తించండి';
}
