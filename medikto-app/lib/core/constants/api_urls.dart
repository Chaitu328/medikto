class ApiUrls {
  // Base URL
  // static const String baseUrl = "https://medikto.onrender.com/api"; // Production Render
  // static const String baseUrl = "http://10.0.2.2:4000/api"; // Local Android Emulator
  // static const String baseUrl = "http://192.168.29.210:4000/api"; // Local Wi-Fi Connection (Old)
  // static const String baseUrl = "http://192.168.1.8:4000/api"; // Local Wi-Fi (Host Computer)
  static const String baseUrl = "https://api-prd.medikto.com/api"; // Production AWS Backend


  // Endpoints
  static const String register = "/auth/register";
  static const String login = "/auth/sendOTP";
  static const String verifyOtp = "/auth/verifyOTP";
  static const String checkPhone = "/auth/check-phone";
  static const String googleAuth = "/auth/google";
  static const String googleCompleteRegistration = "/auth/google/complete-registration";
  static const String reportIssue = "/support/report-issue";
  static const String profile = "/profile";
  static const String subscription = "/subscription";
  static const String subscriptionPlans = "/subscription/plans";
  static const String subscriptionTrial = "/subscription/trial";
  static const String createOrder = "/payments/create-order";
  static const String verifyPayment = "/payments/verify-payment";
  static const String guardianLogin = "/guardian/login";
  static const String changeGuardianPassword = "/guardian/change-password";

  static const String medications = "/medications";
  static String markAstaken(String doseId) => "/dose/$doseId/taken";

  static String todaySchedule = "/today";
  static const String doseHistory = "/doses/history";
  static const String addBloodPressure = "/vitals/blood-pressure";
  static const String addHeartRate = "/vitals/heart-rate";
  static const String addTemperature = "/vitals/temperature";
  static const String addSugar = "/vitals/sugar";
  static const String getVitals = "/vitals";
  static const String exportVitalsPdf = "/vitals/export-pdf";
  static const String exportFullSummaryPdf = "/reports/full-summary-pdf";
  static String updateMedication(String id) => "/medications/$id";
  static String verifyDoseSelfie(String doseId) => "/dose/$doseId/verify";

  static const String uploadMedicalReport = "/reports";
  static const String addPrescription = "/prescriptions";
  static const String adherence = "/adherence";

  static const String getNotifications = "/notifications";
  static String markNotificationAsRead(String id) => "/notifications/$id/read";
  static const String markAllNotificationsAsRead = "/notifications/read-all";
}
