import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_hi.dart';
import 'app_localizations_te.dart';
import 'app_localizations_ur.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('hi'),
    Locale('te'),
    Locale('ur'),
  ];

  /// No description provided for @appName.
  ///
  /// In en, this message translates to:
  /// **'Medikto'**
  String get appName;

  /// No description provided for @language.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get language;

  /// No description provided for @selectLanguage.
  ///
  /// In en, this message translates to:
  /// **'Select Language'**
  String get selectLanguage;

  /// No description provided for @navHome.
  ///
  /// In en, this message translates to:
  /// **'Home'**
  String get navHome;

  /// No description provided for @navMedications.
  ///
  /// In en, this message translates to:
  /// **'Medications'**
  String get navMedications;

  /// No description provided for @navVitals.
  ///
  /// In en, this message translates to:
  /// **'Vitals'**
  String get navVitals;

  /// No description provided for @navProfile.
  ///
  /// In en, this message translates to:
  /// **'Profile'**
  String get navProfile;

  /// No description provided for @goodMorning.
  ///
  /// In en, this message translates to:
  /// **'Good Morning'**
  String get goodMorning;

  /// No description provided for @goodAfternoon.
  ///
  /// In en, this message translates to:
  /// **'Good Afternoon'**
  String get goodAfternoon;

  /// No description provided for @goodEvening.
  ///
  /// In en, this message translates to:
  /// **'Good Evening'**
  String get goodEvening;

  /// No description provided for @helloUser.
  ///
  /// In en, this message translates to:
  /// **'Hello, {name}'**
  String helloUser(String name);

  /// No description provided for @todaysSchedule.
  ///
  /// In en, this message translates to:
  /// **'Today\'s Schedule'**
  String get todaysSchedule;

  /// No description provided for @nextDose.
  ///
  /// In en, this message translates to:
  /// **'Next Dose'**
  String get nextDose;

  /// No description provided for @noUpcomingDoses.
  ///
  /// In en, this message translates to:
  /// **'No upcoming doses for today'**
  String get noUpcomingDoses;

  /// No description provided for @allDosesCompleted.
  ///
  /// In en, this message translates to:
  /// **'All doses completed for today!'**
  String get allDosesCompleted;

  /// No description provided for @periodMorning.
  ///
  /// In en, this message translates to:
  /// **'Morning'**
  String get periodMorning;

  /// No description provided for @periodAfternoon.
  ///
  /// In en, this message translates to:
  /// **'Afternoon'**
  String get periodAfternoon;

  /// No description provided for @periodEvening.
  ///
  /// In en, this message translates to:
  /// **'Evening'**
  String get periodEvening;

  /// No description provided for @periodNight.
  ///
  /// In en, this message translates to:
  /// **'Night'**
  String get periodNight;

  /// No description provided for @statusTaken.
  ///
  /// In en, this message translates to:
  /// **'Taken'**
  String get statusTaken;

  /// No description provided for @statusPending.
  ///
  /// In en, this message translates to:
  /// **'Pending'**
  String get statusPending;

  /// No description provided for @statusMissed.
  ///
  /// In en, this message translates to:
  /// **'Missed'**
  String get statusMissed;

  /// No description provided for @statusCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled'**
  String get statusCancelled;

  /// No description provided for @markTaken.
  ///
  /// In en, this message translates to:
  /// **'Mark Taken'**
  String get markTaken;

  /// No description provided for @verifyWithSelfie.
  ///
  /// In en, this message translates to:
  /// **'Verify with Selfie'**
  String get verifyWithSelfie;

  /// No description provided for @selfieVerified.
  ///
  /// In en, this message translates to:
  /// **'Selfie Verified'**
  String get selfieVerified;

  /// No description provided for @manualEntry.
  ///
  /// In en, this message translates to:
  /// **'Manual'**
  String get manualEntry;

  /// No description provided for @quickHealthLook.
  ///
  /// In en, this message translates to:
  /// **'Quick Health Look'**
  String get quickHealthLook;

  /// No description provided for @shareFullHealthPdf.
  ///
  /// In en, this message translates to:
  /// **'Share Full Health Summary (PDF)'**
  String get shareFullHealthPdf;

  /// No description provided for @shareFullHealthPdfSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Medications, verification logs, vitals & reports in one PIN-protected PDF'**
  String get shareFullHealthPdfSubtitle;

  /// No description provided for @chooseSectionsToInclude.
  ///
  /// In en, this message translates to:
  /// **'Choose sections to include'**
  String get chooseSectionsToInclude;

  /// No description provided for @includeMedications.
  ///
  /// In en, this message translates to:
  /// **'Medications & Schedule'**
  String get includeMedications;

  /// No description provided for @includeVerification.
  ///
  /// In en, this message translates to:
  /// **'Dose Verification History'**
  String get includeVerification;

  /// No description provided for @includeSelfieThumbnails.
  ///
  /// In en, this message translates to:
  /// **'Include Selfie Thumbnails'**
  String get includeSelfieThumbnails;

  /// No description provided for @includeVitals.
  ///
  /// In en, this message translates to:
  /// **'Vitals & Trends'**
  String get includeVitals;

  /// No description provided for @includeReports.
  ///
  /// In en, this message translates to:
  /// **'Medical Reports & Prescriptions'**
  String get includeReports;

  /// No description provided for @enterSecurityPin.
  ///
  /// In en, this message translates to:
  /// **'Enter Security PIN'**
  String get enterSecurityPin;

  /// No description provided for @verifyPinAndShare.
  ///
  /// In en, this message translates to:
  /// **'Verify PIN & Generate PDF'**
  String get verifyPinAndShare;

  /// No description provided for @generatingPdf.
  ///
  /// In en, this message translates to:
  /// **'Generating Health Summary PDF...'**
  String get generatingPdf;

  /// No description provided for @cancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancel;

  /// No description provided for @save.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get save;

  /// No description provided for @confirm.
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get confirm;

  /// No description provided for @done.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get done;

  /// No description provided for @retry.
  ///
  /// In en, this message translates to:
  /// **'Retry'**
  String get retry;

  /// No description provided for @close.
  ///
  /// In en, this message translates to:
  /// **'Close'**
  String get close;

  /// No description provided for @delete.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get delete;

  /// No description provided for @edit.
  ///
  /// In en, this message translates to:
  /// **'Edit'**
  String get edit;

  /// No description provided for @viewAll.
  ///
  /// In en, this message translates to:
  /// **'View All'**
  String get viewAll;

  /// No description provided for @search.
  ///
  /// In en, this message translates to:
  /// **'Search'**
  String get search;

  /// No description provided for @loading.
  ///
  /// In en, this message translates to:
  /// **'Loading...'**
  String get loading;

  /// No description provided for @noDataAvailable.
  ///
  /// In en, this message translates to:
  /// **'No data available'**
  String get noDataAvailable;

  /// No description provided for @bloodPressure.
  ///
  /// In en, this message translates to:
  /// **'Blood Pressure'**
  String get bloodPressure;

  /// No description provided for @bloodSugar.
  ///
  /// In en, this message translates to:
  /// **'Blood Sugar'**
  String get bloodSugar;

  /// No description provided for @heartRate.
  ///
  /// In en, this message translates to:
  /// **'Heart Rate'**
  String get heartRate;

  /// No description provided for @bodyTemperature.
  ///
  /// In en, this message translates to:
  /// **'Body Temperature'**
  String get bodyTemperature;

  /// No description provided for @addBloodPressure.
  ///
  /// In en, this message translates to:
  /// **'Add Blood Pressure'**
  String get addBloodPressure;

  /// No description provided for @addBloodSugar.
  ///
  /// In en, this message translates to:
  /// **'Add Blood Sugar'**
  String get addBloodSugar;

  /// No description provided for @addHeartRate.
  ///
  /// In en, this message translates to:
  /// **'Add Heart Rate'**
  String get addHeartRate;

  /// No description provided for @addBodyTemperature.
  ///
  /// In en, this message translates to:
  /// **'Add Body Temperature'**
  String get addBodyTemperature;

  /// No description provided for @systolic.
  ///
  /// In en, this message translates to:
  /// **'Systolic'**
  String get systolic;

  /// No description provided for @diastolic.
  ///
  /// In en, this message translates to:
  /// **'Diastolic'**
  String get diastolic;

  /// No description provided for @pulse.
  ///
  /// In en, this message translates to:
  /// **'Pulse'**
  String get pulse;

  /// No description provided for @fasting.
  ///
  /// In en, this message translates to:
  /// **'Fasting'**
  String get fasting;

  /// No description provided for @postMeal.
  ///
  /// In en, this message translates to:
  /// **'Post-Meal'**
  String get postMeal;

  /// No description provided for @random.
  ///
  /// In en, this message translates to:
  /// **'Random'**
  String get random;

  /// No description provided for @vitalNormal.
  ///
  /// In en, this message translates to:
  /// **'Normal'**
  String get vitalNormal;

  /// No description provided for @vitalElevated.
  ///
  /// In en, this message translates to:
  /// **'Elevated'**
  String get vitalElevated;

  /// No description provided for @vitalHigh.
  ///
  /// In en, this message translates to:
  /// **'High'**
  String get vitalHigh;

  /// No description provided for @vitalLow.
  ///
  /// In en, this message translates to:
  /// **'Low'**
  String get vitalLow;

  /// No description provided for @addMedication.
  ///
  /// In en, this message translates to:
  /// **'Add Medication'**
  String get addMedication;

  /// No description provided for @myMedications.
  ///
  /// In en, this message translates to:
  /// **'My Medications'**
  String get myMedications;

  /// No description provided for @medicationName.
  ///
  /// In en, this message translates to:
  /// **'Medication Name'**
  String get medicationName;

  /// No description provided for @dosage.
  ///
  /// In en, this message translates to:
  /// **'Dosage'**
  String get dosage;

  /// No description provided for @frequency.
  ///
  /// In en, this message translates to:
  /// **'Frequency'**
  String get frequency;

  /// No description provided for @beforeFood.
  ///
  /// In en, this message translates to:
  /// **'Before Food'**
  String get beforeFood;

  /// No description provided for @afterFood.
  ///
  /// In en, this message translates to:
  /// **'After Food'**
  String get afterFood;

  /// No description provided for @withFood.
  ///
  /// In en, this message translates to:
  /// **'With Food'**
  String get withFood;

  /// No description provided for @adherenceRate.
  ///
  /// In en, this message translates to:
  /// **'Adherence Rate'**
  String get adherenceRate;

  /// No description provided for @activityHistory.
  ///
  /// In en, this message translates to:
  /// **'Activity History'**
  String get activityHistory;

  /// No description provided for @healthRecords.
  ///
  /// In en, this message translates to:
  /// **'Health Records'**
  String get healthRecords;

  /// No description provided for @labReports.
  ///
  /// In en, this message translates to:
  /// **'Lab Reports'**
  String get labReports;

  /// No description provided for @prescriptions.
  ///
  /// In en, this message translates to:
  /// **'Prescriptions'**
  String get prescriptions;

  /// No description provided for @vaccinations.
  ///
  /// In en, this message translates to:
  /// **'Vaccinations'**
  String get vaccinations;

  /// No description provided for @addLabReport.
  ///
  /// In en, this message translates to:
  /// **'Add Lab Report'**
  String get addLabReport;

  /// No description provided for @addPrescription.
  ///
  /// In en, this message translates to:
  /// **'Add Prescription'**
  String get addPrescription;

  /// No description provided for @addVaccination.
  ///
  /// In en, this message translates to:
  /// **'Add Vaccination'**
  String get addVaccination;

  /// No description provided for @notifications.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get notifications;

  /// No description provided for @noNotifications.
  ///
  /// In en, this message translates to:
  /// **'No notifications yet'**
  String get noNotifications;

  /// No description provided for @profileSettings.
  ///
  /// In en, this message translates to:
  /// **'Profile & Settings'**
  String get profileSettings;

  /// No description provided for @editProfile.
  ///
  /// In en, this message translates to:
  /// **'Edit Profile'**
  String get editProfile;

  /// No description provided for @connectedHospitals.
  ///
  /// In en, this message translates to:
  /// **'Hospital Connections'**
  String get connectedHospitals;

  /// No description provided for @connectAHospital.
  ///
  /// In en, this message translates to:
  /// **'Connect a Hospital'**
  String get connectAHospital;

  /// No description provided for @noConnectedHospitals.
  ///
  /// In en, this message translates to:
  /// **'No Connected Hospitals'**
  String get noConnectedHospitals;

  /// No description provided for @disconnectHospital.
  ///
  /// In en, this message translates to:
  /// **'Disconnect Hospital'**
  String get disconnectHospital;

  /// No description provided for @manageCaretakers.
  ///
  /// In en, this message translates to:
  /// **'Family & Caretakers'**
  String get manageCaretakers;

  /// No description provided for @premiumPlan.
  ///
  /// In en, this message translates to:
  /// **'Premium Plan'**
  String get premiumPlan;

  /// No description provided for @basicPlan.
  ///
  /// In en, this message translates to:
  /// **'Basic Plan'**
  String get basicPlan;

  /// No description provided for @upgradeToPremium.
  ///
  /// In en, this message translates to:
  /// **'Upgrade to Premium'**
  String get upgradeToPremium;

  /// No description provided for @firstThreeMonthsFree.
  ///
  /// In en, this message translates to:
  /// **'First 3 Months Free'**
  String get firstThreeMonthsFree;

  /// No description provided for @darkMode.
  ///
  /// In en, this message translates to:
  /// **'Dark Mode'**
  String get darkMode;

  /// No description provided for @securityPin.
  ///
  /// In en, this message translates to:
  /// **'Security PIN'**
  String get securityPin;

  /// No description provided for @changePin.
  ///
  /// In en, this message translates to:
  /// **'Change PIN'**
  String get changePin;

  /// No description provided for @changePassword.
  ///
  /// In en, this message translates to:
  /// **'Change Password'**
  String get changePassword;

  /// No description provided for @helpAndFaq.
  ///
  /// In en, this message translates to:
  /// **'Help & FAQ'**
  String get helpAndFaq;

  /// No description provided for @contactSupport.
  ///
  /// In en, this message translates to:
  /// **'Contact Support'**
  String get contactSupport;

  /// No description provided for @reportIssue.
  ///
  /// In en, this message translates to:
  /// **'Report an Issue'**
  String get reportIssue;

  /// No description provided for @privacyPolicy.
  ///
  /// In en, this message translates to:
  /// **'Privacy Policy'**
  String get privacyPolicy;

  /// No description provided for @termsAndConditions.
  ///
  /// In en, this message translates to:
  /// **'Terms & Conditions'**
  String get termsAndConditions;

  /// No description provided for @logout.
  ///
  /// In en, this message translates to:
  /// **'Logout'**
  String get logout;

  /// No description provided for @logoutConfirm.
  ///
  /// In en, this message translates to:
  /// **'Are you sure you want to logout?'**
  String get logoutConfirm;

  /// No description provided for @welcomeTitle.
  ///
  /// In en, this message translates to:
  /// **'Welcome to Medikto'**
  String get welcomeTitle;

  /// No description provided for @welcomeSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Smart medication reminders, vitals tracking, and connected care for your family.'**
  String get welcomeSubtitle;

  /// No description provided for @getStarted.
  ///
  /// In en, this message translates to:
  /// **'Get Started'**
  String get getStarted;

  /// No description provided for @loginTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign In'**
  String get loginTitle;

  /// No description provided for @loginSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Enter your mobile number to continue'**
  String get loginSubtitle;

  /// No description provided for @phoneNumber.
  ///
  /// In en, this message translates to:
  /// **'Mobile Number'**
  String get phoneNumber;

  /// No description provided for @sendOtp.
  ///
  /// In en, this message translates to:
  /// **'Send OTP'**
  String get sendOtp;

  /// No description provided for @verifyOtp.
  ///
  /// In en, this message translates to:
  /// **'Verify OTP'**
  String get verifyOtp;

  /// No description provided for @enterOtpSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Enter the 6-digit verification code sent to your mobile'**
  String get enterOtpSubtitle;

  /// No description provided for @resendOtp.
  ///
  /// In en, this message translates to:
  /// **'Resend OTP'**
  String get resendOtp;

  /// No description provided for @createAccount.
  ///
  /// In en, this message translates to:
  /// **'Create Account'**
  String get createAccount;

  /// No description provided for @fullName.
  ///
  /// In en, this message translates to:
  /// **'Full Name'**
  String get fullName;

  /// No description provided for @emailAddress.
  ///
  /// In en, this message translates to:
  /// **'Email Address'**
  String get emailAddress;

  /// No description provided for @continueWithGoogle.
  ///
  /// In en, this message translates to:
  /// **'Continue with Google'**
  String get continueWithGoogle;

  /// No description provided for @enterPin.
  ///
  /// In en, this message translates to:
  /// **'Enter Your PIN'**
  String get enterPin;

  /// No description provided for @setPin.
  ///
  /// In en, this message translates to:
  /// **'Set Security PIN'**
  String get setPin;

  /// No description provided for @confirmPin.
  ///
  /// In en, this message translates to:
  /// **'Confirm Security PIN'**
  String get confirmPin;

  /// No description provided for @incorrectPin.
  ///
  /// In en, this message translates to:
  /// **'Incorrect PIN. Please try again.'**
  String get incorrectPin;

  /// No description provided for @dosageReminderNote.
  ///
  /// In en, this message translates to:
  /// **'Always follow your doctor\'s prescribed dose and schedule.'**
  String get dosageReminderNote;

  /// No description provided for @dashboardLabel.
  ///
  /// In en, this message translates to:
  /// **'DASHBOARD'**
  String get dashboardLabel;

  /// No description provided for @readyForCheckup.
  ///
  /// In en, this message translates to:
  /// **'Ready for your checkup?'**
  String get readyForCheckup;

  /// No description provided for @guardianPortal.
  ///
  /// In en, this message translates to:
  /// **'Guardian Portal'**
  String get guardianPortal;

  /// No description provided for @medicationsRecord.
  ///
  /// In en, this message translates to:
  /// **'Medications record'**
  String get medicationsRecord;

  /// No description provided for @last7DaysPerformance.
  ///
  /// In en, this message translates to:
  /// **'Last 7 Days performance'**
  String get last7DaysPerformance;

  /// No description provided for @statusActive.
  ///
  /// In en, this message translates to:
  /// **'Active'**
  String get statusActive;

  /// No description provided for @monitoredPatient.
  ///
  /// In en, this message translates to:
  /// **'MONITORED PATIENT'**
  String get monitoredPatient;

  /// No description provided for @noPatientsLinked.
  ///
  /// In en, this message translates to:
  /// **'No patients linked to your account yet.'**
  String get noPatientsLinked;

  /// No description provided for @goPremium.
  ///
  /// In en, this message translates to:
  /// **'Go Premium'**
  String get goPremium;

  /// No description provided for @unlockInsights.
  ///
  /// In en, this message translates to:
  /// **'Unlock insights, smart alerts & reports'**
  String get unlockInsights;

  /// No description provided for @upgradeAction.
  ///
  /// In en, this message translates to:
  /// **'UPGRADE'**
  String get upgradeAction;

  /// No description provided for @dateRange.
  ///
  /// In en, this message translates to:
  /// **'DATE RANGE'**
  String get dateRange;

  /// No description provided for @last7Days.
  ///
  /// In en, this message translates to:
  /// **'Last 7 Days'**
  String get last7Days;

  /// No description provided for @last30Days.
  ///
  /// In en, this message translates to:
  /// **'Last 30 Days'**
  String get last30Days;

  /// No description provided for @last90Days.
  ///
  /// In en, this message translates to:
  /// **'Last 90 Days'**
  String get last90Days;

  /// No description provided for @allTime.
  ///
  /// In en, this message translates to:
  /// **'All Time'**
  String get allTime;

  /// No description provided for @customRange.
  ///
  /// In en, this message translates to:
  /// **'Custom'**
  String get customRange;

  /// No description provided for @pdfMedicationsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Active & past medicines, dosage, timings & instructions'**
  String get pdfMedicationsSubtitle;

  /// No description provided for @pdfVerificationSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Adherence %, Selfie Verified vs Manual log & timestamps'**
  String get pdfVerificationSubtitle;

  /// No description provided for @pdfSelfieThumbnailsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Embeds up to 12 recent selfie thumbnails (larger PDF)'**
  String get pdfSelfieThumbnailsSubtitle;

  /// No description provided for @pdfVitalsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Blood Pressure, Heart Rate, Blood Sugar & Temperature'**
  String get pdfVitalsSubtitle;

  /// No description provided for @pdfReportsSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Uploaded lab reports, medical documents & prescriptions'**
  String get pdfReportsSubtitle;

  /// No description provided for @quickAction.
  ///
  /// In en, this message translates to:
  /// **'QUICK ACTION'**
  String get quickAction;

  /// No description provided for @addMedicationDesc.
  ///
  /// In en, this message translates to:
  /// **'Keep track of your health by adding your daily prescriptions.'**
  String get addMedicationDesc;

  /// No description provided for @reminderActionRequired.
  ///
  /// In en, this message translates to:
  /// **'REMINDER: ACTION REQUIRED'**
  String get reminderActionRequired;

  /// No description provided for @markAsTaken.
  ///
  /// In en, this message translates to:
  /// **'Mark as Taken'**
  String get markAsTaken;

  /// No description provided for @missedDose.
  ///
  /// In en, this message translates to:
  /// **'Missed Dose'**
  String get missedDose;

  /// No description provided for @medicineTaken.
  ///
  /// In en, this message translates to:
  /// **'Medicine Taken'**
  String get medicineTaken;

  /// No description provided for @failedToLoadSchedule.
  ///
  /// In en, this message translates to:
  /// **'Failed to load schedule'**
  String get failedToLoadSchedule;

  /// No description provided for @deleteMedicationTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete Medication?'**
  String get deleteMedicationTitle;

  /// No description provided for @deleteMedicationConfirm.
  ///
  /// In en, this message translates to:
  /// **'Are you sure you want to delete this medication?'**
  String get deleteMedicationConfirm;

  /// No description provided for @addShort.
  ///
  /// In en, this message translates to:
  /// **'Add'**
  String get addShort;

  /// No description provided for @medicalDocumentsHub.
  ///
  /// In en, this message translates to:
  /// **'Medical Documents & Vitals Hub'**
  String get medicalDocumentsHub;

  /// No description provided for @medicalDocumentsHubDesc.
  ///
  /// In en, this message translates to:
  /// **'View your complete vitals history, medical reports & prescriptions.'**
  String get medicalDocumentsHubDesc;

  /// No description provided for @openDocumentsHub.
  ///
  /// In en, this message translates to:
  /// **'Open Documents Hub'**
  String get openDocumentsHub;

  /// No description provided for @notesOptional.
  ///
  /// In en, this message translates to:
  /// **'Notes (Optional)'**
  String get notesOptional;

  /// No description provided for @bpGuidance.
  ///
  /// In en, this message translates to:
  /// **'Enter your systolic and diastolic blood pressure readings below.'**
  String get bpGuidance;

  /// No description provided for @sugarGuidance.
  ///
  /// In en, this message translates to:
  /// **'Enter your glucose reading in milligrams per deciliter (mg/dL).'**
  String get sugarGuidance;

  /// No description provided for @heartRateGuidance.
  ///
  /// In en, this message translates to:
  /// **'Enter your pulse reading in beats per minute (BPM).'**
  String get heartRateGuidance;

  /// No description provided for @temperatureGuidance.
  ///
  /// In en, this message translates to:
  /// **'Enter your temperature in degrees Fahrenheit (°F).'**
  String get temperatureGuidance;

  /// No description provided for @membershipSection.
  ///
  /// In en, this message translates to:
  /// **'Membership'**
  String get membershipSection;

  /// No description provided for @subscriptionAndPlans.
  ///
  /// In en, this message translates to:
  /// **'Subscription & Plans'**
  String get subscriptionAndPlans;

  /// No description provided for @settingsSection.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settingsSection;

  /// No description provided for @accessSection.
  ///
  /// In en, this message translates to:
  /// **'Access'**
  String get accessSection;

  /// No description provided for @appearance.
  ///
  /// In en, this message translates to:
  /// **'Appearance'**
  String get appearance;

  /// No description provided for @selectTheme.
  ///
  /// In en, this message translates to:
  /// **'Select Theme'**
  String get selectTheme;

  /// No description provided for @darkThemeDefault.
  ///
  /// In en, this message translates to:
  /// **'Dark Theme (Default)'**
  String get darkThemeDefault;

  /// No description provided for @sleekDarkInterface.
  ///
  /// In en, this message translates to:
  /// **'Sleek dark interface'**
  String get sleekDarkInterface;

  /// No description provided for @lightTheme.
  ///
  /// In en, this message translates to:
  /// **'Light Theme'**
  String get lightTheme;

  /// No description provided for @crispLightInterface.
  ///
  /// In en, this message translates to:
  /// **'Crisp, high-contrast light interface'**
  String get crispLightInterface;

  /// No description provided for @disableNotificationsTitle.
  ///
  /// In en, this message translates to:
  /// **'Disable Notifications?'**
  String get disableNotificationsTitle;

  /// No description provided for @disableNotificationsDesc.
  ///
  /// In en, this message translates to:
  /// **'Switching off will stop critical notifications for the medicines.'**
  String get disableNotificationsDesc;

  /// No description provided for @keepEnabled.
  ///
  /// In en, this message translates to:
  /// **'Keep Enabled'**
  String get keepEnabled;

  /// No description provided for @turnOff.
  ///
  /// In en, this message translates to:
  /// **'Turn Off'**
  String get turnOff;

  /// No description provided for @resetAppPin.
  ///
  /// In en, this message translates to:
  /// **'Reset App PIN'**
  String get resetAppPin;

  /// No description provided for @resetAppPinDesc.
  ///
  /// In en, this message translates to:
  /// **'Reset your PIN via SMS verification'**
  String get resetAppPinDesc;

  /// No description provided for @userQuery.
  ///
  /// In en, this message translates to:
  /// **'User Query'**
  String get userQuery;

  /// No description provided for @deleteAccount.
  ///
  /// In en, this message translates to:
  /// **'Delete Account'**
  String get deleteAccount;

  /// No description provided for @deleteAccountWarning.
  ///
  /// In en, this message translates to:
  /// **'This action is permanent and cannot be undone.\n\nAll your medical data, profile, and active subscriptions will be permanently removed.'**
  String get deleteAccountWarning;

  /// No description provided for @deletePermanently.
  ///
  /// In en, this message translates to:
  /// **'Delete Permanently'**
  String get deletePermanently;

  /// No description provided for @verifiedBadge.
  ///
  /// In en, this message translates to:
  /// **'Verified'**
  String get verifiedBadge;

  /// No description provided for @guardianAccountBadge.
  ///
  /// In en, this message translates to:
  /// **'GUARDIAN ACCOUNT'**
  String get guardianAccountBadge;

  /// No description provided for @noConnectedHospitalsDesc.
  ///
  /// In en, this message translates to:
  /// **'You aren\'t connected to any hospitals yet. Select a hospital using the button below to initiate connection.'**
  String get noConnectedHospitalsDesc;

  /// No description provided for @revokeAccessTitle.
  ///
  /// In en, this message translates to:
  /// **'Revoke Access?'**
  String get revokeAccessTitle;

  /// No description provided for @disconnectAction.
  ///
  /// In en, this message translates to:
  /// **'Disconnect'**
  String get disconnectAction;

  /// No description provided for @markAllAsRead.
  ///
  /// In en, this message translates to:
  /// **'Mark all as read'**
  String get markAllAsRead;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'hi', 'te', 'ur'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppLocalizationsEn();
    case 'hi':
      return AppLocalizationsHi();
    case 'te':
      return AppLocalizationsTe();
    case 'ur':
      return AppLocalizationsUr();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
