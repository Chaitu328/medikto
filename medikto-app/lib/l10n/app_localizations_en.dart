// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'Medikto';

  @override
  String get language => 'Language';

  @override
  String get selectLanguage => 'Select Language';

  @override
  String get navHome => 'Home';

  @override
  String get navMedications => 'Medications';

  @override
  String get navVitals => 'Vitals';

  @override
  String get navProfile => 'Profile';

  @override
  String get goodMorning => 'Good Morning';

  @override
  String get goodAfternoon => 'Good Afternoon';

  @override
  String get goodEvening => 'Good Evening';

  @override
  String helloUser(String name) {
    return 'Hello, $name';
  }

  @override
  String get todaysSchedule => 'Today\'s Schedule';

  @override
  String get nextDose => 'Next Dose';

  @override
  String get noUpcomingDoses => 'No upcoming doses for today';

  @override
  String get allDosesCompleted => 'All doses completed for today!';

  @override
  String get periodMorning => 'Morning';

  @override
  String get periodAfternoon => 'Afternoon';

  @override
  String get periodEvening => 'Evening';

  @override
  String get periodNight => 'Night';

  @override
  String get statusTaken => 'Taken';

  @override
  String get statusPending => 'Pending';

  @override
  String get statusMissed => 'Missed';

  @override
  String get statusCancelled => 'Cancelled';

  @override
  String get markTaken => 'Mark Taken';

  @override
  String get verifyWithSelfie => 'Verify with Selfie';

  @override
  String get selfieVerified => 'Selfie Verified';

  @override
  String get manualEntry => 'Manual';

  @override
  String get quickHealthLook => 'Quick Health Look';

  @override
  String get shareFullHealthPdf => 'Share Full Health Summary (PDF)';

  @override
  String get shareFullHealthPdfSubtitle =>
      'Medications, verification logs, vitals & reports in one PIN-protected PDF';

  @override
  String get chooseSectionsToInclude => 'Choose sections to include';

  @override
  String get includeMedications => 'Medications & Schedule';

  @override
  String get includeVerification => 'Dose Verification History';

  @override
  String get includeSelfieThumbnails => 'Include Selfie Thumbnails';

  @override
  String get includeVitals => 'Vitals & Trends';

  @override
  String get includeReports => 'Medical Reports & Prescriptions';

  @override
  String get enterSecurityPin => 'Enter Security PIN';

  @override
  String get verifyPinAndShare => 'Verify PIN & Generate PDF';

  @override
  String get generatingPdf => 'Generating Health Summary PDF...';

  @override
  String get cancel => 'Cancel';

  @override
  String get save => 'Save';

  @override
  String get confirm => 'Confirm';

  @override
  String get done => 'Done';

  @override
  String get retry => 'Retry';

  @override
  String get close => 'Close';

  @override
  String get delete => 'Delete';

  @override
  String get edit => 'Edit';

  @override
  String get viewAll => 'View All';

  @override
  String get search => 'Search';

  @override
  String get loading => 'Loading...';

  @override
  String get noDataAvailable => 'No data available';

  @override
  String get bloodPressure => 'Blood Pressure';

  @override
  String get bloodSugar => 'Blood Sugar';

  @override
  String get heartRate => 'Heart Rate';

  @override
  String get bodyTemperature => 'Body Temperature';

  @override
  String get addBloodPressure => 'Add Blood Pressure';

  @override
  String get addBloodSugar => 'Add Blood Sugar';

  @override
  String get addHeartRate => 'Add Heart Rate';

  @override
  String get addBodyTemperature => 'Add Body Temperature';

  @override
  String get systolic => 'Systolic';

  @override
  String get diastolic => 'Diastolic';

  @override
  String get pulse => 'Pulse';

  @override
  String get fasting => 'Fasting';

  @override
  String get postMeal => 'Post-Meal';

  @override
  String get random => 'Random';

  @override
  String get vitalNormal => 'Normal';

  @override
  String get vitalElevated => 'Elevated';

  @override
  String get vitalHigh => 'High';

  @override
  String get vitalLow => 'Low';

  @override
  String get addMedication => 'Add Medication';

  @override
  String get myMedications => 'My Medications';

  @override
  String get medicationName => 'Medication Name';

  @override
  String get dosage => 'Dosage';

  @override
  String get frequency => 'Frequency';

  @override
  String get beforeFood => 'Before Food';

  @override
  String get afterFood => 'After Food';

  @override
  String get withFood => 'With Food';

  @override
  String get adherenceRate => 'Adherence Rate';

  @override
  String get activityHistory => 'Activity History';

  @override
  String get healthRecords => 'Health Records';

  @override
  String get labReports => 'Lab Reports';

  @override
  String get prescriptions => 'Prescriptions';

  @override
  String get vaccinations => 'Vaccinations';

  @override
  String get addLabReport => 'Add Lab Report';

  @override
  String get addPrescription => 'Add Prescription';

  @override
  String get addVaccination => 'Add Vaccination';

  @override
  String get notifications => 'Notifications';

  @override
  String get noNotifications => 'No notifications yet';

  @override
  String get profileSettings => 'Profile & Settings';

  @override
  String get editProfile => 'Edit Profile';

  @override
  String get connectedHospitals => 'Hospital Connections';

  @override
  String get connectAHospital => 'Connect a Hospital';

  @override
  String get noConnectedHospitals => 'No Connected Hospitals';

  @override
  String get disconnectHospital => 'Disconnect Hospital';

  @override
  String get manageCaretakers => 'Family & Caretakers';

  @override
  String get premiumPlan => 'Premium Plan';

  @override
  String get basicPlan => 'Basic Plan';

  @override
  String get upgradeToPremium => 'Upgrade to Premium';

  @override
  String get firstThreeMonthsFree => 'First 3 Months Free';

  @override
  String get darkMode => 'Dark Mode';

  @override
  String get securityPin => 'Security PIN';

  @override
  String get changePin => 'Change PIN';

  @override
  String get changePassword => 'Change Password';

  @override
  String get helpAndFaq => 'Help & FAQ';

  @override
  String get contactSupport => 'Contact Support';

  @override
  String get reportIssue => 'Report an Issue';

  @override
  String get privacyPolicy => 'Privacy Policy';

  @override
  String get termsAndConditions => 'Terms & Conditions';

  @override
  String get logout => 'Logout';

  @override
  String get logoutConfirm => 'Are you sure you want to logout?';

  @override
  String get welcomeTitle => 'Welcome to Medikto';

  @override
  String get welcomeSubtitle =>
      'Smart medication reminders, vitals tracking, and connected care for your family.';

  @override
  String get getStarted => 'Get Started';

  @override
  String get loginTitle => 'Sign In';

  @override
  String get loginSubtitle => 'Enter your mobile number to continue';

  @override
  String get phoneNumber => 'Mobile Number';

  @override
  String get sendOtp => 'Send OTP';

  @override
  String get verifyOtp => 'Verify OTP';

  @override
  String get enterOtpSubtitle =>
      'Enter the 6-digit verification code sent to your mobile';

  @override
  String get resendOtp => 'Resend OTP';

  @override
  String get createAccount => 'Create Account';

  @override
  String get fullName => 'Full Name';

  @override
  String get emailAddress => 'Email Address';

  @override
  String get continueWithGoogle => 'Continue with Google';

  @override
  String get enterPin => 'Enter Your PIN';

  @override
  String get setPin => 'Set Security PIN';

  @override
  String get confirmPin => 'Confirm Security PIN';

  @override
  String get incorrectPin => 'Incorrect PIN. Please try again.';

  @override
  String get dosageReminderNote =>
      'Always follow your doctor\'s prescribed dose and schedule.';

  @override
  String get dashboardLabel => 'DASHBOARD';

  @override
  String get readyForCheckup => 'Ready for your checkup?';

  @override
  String get guardianPortal => 'Guardian Portal';

  @override
  String get medicationsRecord => 'Medications record';

  @override
  String get last7DaysPerformance => 'Last 7 Days performance';

  @override
  String get statusActive => 'Active';

  @override
  String get monitoredPatient => 'MONITORED PATIENT';

  @override
  String get noPatientsLinked => 'No patients linked to your account yet.';

  @override
  String get goPremium => 'Go Premium';

  @override
  String get unlockInsights => 'Unlock insights, smart alerts & reports';

  @override
  String get upgradeAction => 'UPGRADE';

  @override
  String get dateRange => 'DATE RANGE';

  @override
  String get last7Days => 'Last 7 Days';

  @override
  String get last30Days => 'Last 30 Days';

  @override
  String get last90Days => 'Last 90 Days';

  @override
  String get allTime => 'All Time';

  @override
  String get customRange => 'Custom';

  @override
  String get pdfMedicationsSubtitle =>
      'Active & past medicines, dosage, timings & instructions';

  @override
  String get pdfVerificationSubtitle =>
      'Adherence %, Selfie Verified vs Manual log & timestamps';

  @override
  String get pdfSelfieThumbnailsSubtitle =>
      'Embeds up to 12 recent selfie thumbnails (larger PDF)';

  @override
  String get pdfVitalsSubtitle =>
      'Blood Pressure, Heart Rate, Blood Sugar & Temperature';

  @override
  String get pdfReportsSubtitle =>
      'Uploaded lab reports, medical documents & prescriptions';

  @override
  String get quickAction => 'QUICK ACTION';

  @override
  String get addMedicationDesc =>
      'Keep track of your health by adding your daily prescriptions.';

  @override
  String get reminderActionRequired => 'REMINDER: ACTION REQUIRED';

  @override
  String get markAsTaken => 'Mark as Taken';

  @override
  String get missedDose => 'Missed Dose';

  @override
  String get medicineTaken => 'Medicine Taken';

  @override
  String get failedToLoadSchedule => 'Failed to load schedule';

  @override
  String get deleteMedicationTitle => 'Delete Medication?';

  @override
  String get deleteMedicationConfirm =>
      'Are you sure you want to delete this medication?';

  @override
  String get addShort => 'Add';

  @override
  String get medicalDocumentsHub => 'Medical Documents & Vitals Hub';

  @override
  String get medicalDocumentsHubDesc =>
      'View your complete vitals history, medical reports & prescriptions.';

  @override
  String get openDocumentsHub => 'Open Documents Hub';

  @override
  String get notesOptional => 'Notes (Optional)';

  @override
  String get bpGuidance =>
      'Enter your systolic and diastolic blood pressure readings below.';

  @override
  String get sugarGuidance =>
      'Enter your glucose reading in milligrams per deciliter (mg/dL).';

  @override
  String get heartRateGuidance =>
      'Enter your pulse reading in beats per minute (BPM).';

  @override
  String get temperatureGuidance =>
      'Enter your temperature in degrees Fahrenheit (°F).';

  @override
  String get membershipSection => 'Membership';

  @override
  String get subscriptionAndPlans => 'Subscription & Plans';

  @override
  String get settingsSection => 'Settings';

  @override
  String get accessSection => 'Access';

  @override
  String get appearance => 'Appearance';

  @override
  String get selectTheme => 'Select Theme';

  @override
  String get darkThemeDefault => 'Dark Theme (Default)';

  @override
  String get sleekDarkInterface => 'Sleek dark interface';

  @override
  String get lightTheme => 'Light Theme';

  @override
  String get crispLightInterface => 'Crisp, high-contrast light interface';

  @override
  String get disableNotificationsTitle => 'Disable Notifications?';

  @override
  String get disableNotificationsDesc =>
      'Switching off will stop critical notifications for the medicines.';

  @override
  String get keepEnabled => 'Keep Enabled';

  @override
  String get turnOff => 'Turn Off';

  @override
  String get resetAppPin => 'Reset App PIN';

  @override
  String get resetAppPinDesc => 'Reset your PIN via SMS verification';

  @override
  String get userQuery => 'User Query';

  @override
  String get deleteAccount => 'Delete Account';

  @override
  String get deleteAccountWarning =>
      'This action is permanent and cannot be undone.\n\nAll your medical data, profile, and active subscriptions will be permanently removed.';

  @override
  String get deletePermanently => 'Delete Permanently';

  @override
  String get verifiedBadge => 'Verified';

  @override
  String get guardianAccountBadge => 'GUARDIAN ACCOUNT';

  @override
  String get noConnectedHospitalsDesc =>
      'You aren\'t connected to any hospitals yet. Select a hospital using the button below to initiate connection.';

  @override
  String get revokeAccessTitle => 'Revoke Access?';

  @override
  String get disconnectAction => 'Disconnect';

  @override
  String get markAllAsRead => 'Mark all as read';
}
