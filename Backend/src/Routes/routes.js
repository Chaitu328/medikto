  const express = require("express");
  const router = express.Router();
  const auth = require("../middlewares/authmiddleware");
  const {
    authLimiter,
    registerSlowDown,
    registerLimiter,
    registerIdentifierLimiter,
    contactLimiter,
    contactDailyLimiter,
    sensitiveActionLimiter,
  } = require("../middlewares/rateLimiter");
  const { verifyAppCheck } = require("../middlewares/appCheckMiddleware");

  const upload = require("../utils/multer");

  const {
    getProfile,
    getAllUsers,
    updateProfile,
    addFamilyMember,
    getConnectedHospitals,
    unlinkHospital,
    updateFCMToken,
    inviteCaretaker,
    getCaretakers,
    deleteCaretaker,
    getCaretakerPatients,
    deleteProfile,
    getPatientChurnEvents
  } = require("../controllers/userController");

  const {
    getSubscriptionStatus,
    getPlans,
    startTrial,
    updateSubscription,
    grantAdminSubscription,
  } = require("../controllers/subscriptionController");

  const {
    sendLinkOTP,
    verifyAndLink,
    requestHospitalLink,
    approvePatientLink,
    rejectPatientLink,
    createHospitalWithAdmin,
    getHospitals,
    getHospitalById,
    updateHospital,
    updateHospitalStatus,
    deleteHospital
  } = require("../controllers/hospitalController");

  const {
    addMedication,
    getMedications,
    updateMedication,
    updateMedicationStatus,
    deleteMedication,
    markAsTaken,
    verifyWithSelfie,
    getTodaySchedule,
    getDoseHistory,
    deleteSelfie,
    recoverSelfie,
    adminDeleteSelfie,
    getDeletedSelfies
  } = require("../controllers/medicationController");

  // const {
  //   takeMedication,
  //   getLogs,
  //   getCompliance,
  //   deleteLog,
  //   exportLogs
  // } = require("../controllers/logController");

  const {
    uploadReport,
    getReports,
    getReportsByType,
    getReportById,
    updateReport,
    deleteReport,
    downloadReportFile,
    exportFullHealthSummaryPdf,
  } = require("../controllers/reportController");

  const {
    verifyOTP,
    register,
    adminLogin,
    changePassword,
    toggleAdminStatus,
    deleteAdmin,
    checkPhone,
    googleAuth,
    completeGoogleRegistration,
    logout,
  } = require("../controllers/authContoller");

  const {
    reportIssue,
    publicContact,
  } = require("../controllers/supportController");

  const {
    getVitals,
    getVitalById,
    updateVital,
    deleteVital,
    addBloodPressure,
    addHeartRate,
    addTemperature,
    addSugar,
    exportVitalsPdf
  } = require("../controllers/vitalsController");

  const {
    addPrescription,
    getPrescriptions,
    getPrescriptionById,
    updatePrescription,
    deletePrescription,
    downloadPrescriptionFile,
  } = require("../controllers/prescriptionController");

  const {
    getAdherence,
  } = require("../controllers/dashboardController");

  const {
    getNotifications,
    markAsRead,
    markAllAsRead
  } = require("../controllers/notificationController");

  const {
    loginSuccess,
  } = require("../controllers/superadminController");

  const {
    createGuardian,
    guardianLogin,
    changeGuardianPassword,
    getGuardianInvitations,
    acceptInvitation,
    rejectInvitation,
    getAllGuardians,
    updateGuardianStatus,
    resendGuardianCredentials,
    deleteGuardian
  } = require("../controllers/guardianController");

  const {
    createOrder,
    verifyPayment,
    handleWebhook
  } = require("../controllers/paymentController");

  const {
    getMfaStatus,
    setupMfa,
    verifyMfaSetup,
    disableMfa,
    resetUserMfa,
    completeMfaLogin,
  } = require("../controllers/mfaController");

  const passport = require("passport");

  // ================= AUTH =================
  router.post("/auth/verifyOTP", authLimiter, verifyAppCheck, verifyOTP);
  router.post(
    "/auth/register",
    registerSlowDown,
    registerLimiter,
    registerIdentifierLimiter,
    verifyAppCheck,
    register
  );
  router.post("/auth/check-phone", authLimiter, verifyAppCheck, checkPhone);
  router.post("/auth/google", authLimiter, verifyAppCheck, googleAuth);
  router.post("/auth/google/complete-registration", registerLimiter, verifyAppCheck, completeGoogleRegistration);
  router.post("/auth/logout", auth, logout);

  // ================= SUPPORT & ISSUE REPORTING =================
  router.post("/support/report-issue", auth, sensitiveActionLimiter, reportIssue);
  router.post("/public/contact", contactLimiter, contactDailyLimiter, publicContact);

  // ================= ADMIN AUTH (HOSPITAL ADMINS) =================
  router.post("/admin/login", authLimiter, adminLogin);
  router.post("/admin/login/mfa", authLimiter, completeMfaLogin("admin"));
  router.put("/admin/change-password", auth, sensitiveActionLimiter, changePassword);

  // ================= MFA (FREE TOTP AUTHENTICATOR APP) =================
  router.get("/mfa/status", auth, getMfaStatus);
  router.post("/mfa/setup", auth, sensitiveActionLimiter, setupMfa);
  router.post("/mfa/verify-setup", auth, sensitiveActionLimiter, verifyMfaSetup);
  router.post("/mfa/disable", auth, sensitiveActionLimiter, disableMfa);
  router.post("/mfa/reset/:id", auth, auth.requireSuperAdmin, sensitiveActionLimiter, resetUserMfa);
  router.patch(
    "/admins/:id/status",
    auth,
    auth.requireSuperAdmin,
    toggleAdminStatus
  );

  router.delete(
    "/admins/:id",
    auth,
    auth.requireSuperAdmin,
    deleteAdmin
  );

  // ================= SUPER ADMIN GOOGLE AUTH =================
  const getFrontendOrigin = (req) => {
    const defaultOrigin = process.env.ADMIN_URL || "https://admin.medikto.com";
    let target = req.query?.redirect_uri || req.query?.returnTo;

    if (!target && req.query?.state) {
      try {
        const decoded = JSON.parse(Buffer.from(req.query.state, "base64").toString("utf-8"));
        target = decoded.origin;
      } catch (e) {}
    }

    if (!target && req.headers?.referer) {
      try {
        const refUrl = new URL(req.headers.referer);
        target = refUrl.origin;
      } catch (e) {}
    }

    if (target) {
      try {
        const url = new URL(target);
        if (
          url.hostname === "localhost" ||
          url.hostname === "127.0.0.1" ||
          url.hostname.endsWith(".medikto.com") ||
          url.hostname === "medikto.com"
        ) {
          return url.origin;
        }
      } catch (e) {}
    }

    return defaultOrigin;
  };

  // Login with Google (preserves frontend origin in OAuth state)
  router.get("/superadmin/google", (req, res, next) => {
    const origin = getFrontendOrigin(req);
    const state = Buffer.from(JSON.stringify({ origin })).toString("base64");
    passport.authenticate("google", {
      scope: ["profile", "email"],
      state,
    })(req, res, next);
  });

  // Google Callback
  router.get("/superadmin/google/callback", (req, res, next) => {
    const origin = getFrontendOrigin(req);
    passport.authenticate("google", { session: false }, (err, user, info) => {
      if (err || !user) {
        return res.redirect(`${origin}/superadmin/login?error=unauthorized`);
      }
      req.user = user;
      return loginSuccess(req, res);
    })(req, res, next);
  });


  // ================= USER =================
  router.get("/profile", auth, getProfile);
  router.get("/users", auth, auth.requireAdminOrSuperAdmin, getAllUsers);
  router.put("/profile", auth, upload.single("image"), updateProfile);
  router.delete("/profile", auth, deleteProfile);
  router.post("/family-members", auth, auth.blockGuardianWrite, addFamilyMember);
  router.put("/profile/fcm-token", auth, updateFCMToken);

  // ================= SUBSCRIPTION =================
  router.get("/subscription", auth, getSubscriptionStatus);
  router.get("/subscription/plans", getPlans);
  router.post("/subscription/trial", auth, auth.blockGuardianWrite, startTrial);
  router.put("/subscription", auth, auth.blockGuardianWrite, updateSubscription);
  router.post("/subscription/admin-grant", auth, auth.requireAdminOrSuperAdmin, grantAdminSubscription);
  router.post("/subscription/upgrade", auth, auth.requireAdminOrSuperAdmin, grantAdminSubscription);

  // ================= HOSPITAL LINKS =================
  router.post("/hospitals/send-link-otp", auth, auth.requireAdminOrSuperAdmin, sendLinkOTP);          // admin-initiated (legacy)
  router.post("/hospitals/verify-link", auth, auth.requireAdminOrSuperAdmin, verifyAndLink);           // admin verifies (legacy)
  router.post("/hospitals/request-link", auth, requestHospitalLink);    // patient initiates request
  router.post("/hospitals/approve-link", auth, auth.requireAdminOrSuperAdmin, approvePatientLink);     // admin approves request
  router.post("/hospitals/reject-link", auth, auth.requireAdminOrSuperAdmin, rejectPatientLink);       // admin rejects request
  router.get("/profile/hospitals", auth, getConnectedHospitals);
  router.delete("/profile/hospitals/:hospitalId", auth, unlinkHospital);

  // ================= SUPER ADMIN HOSPITAL MANAGEMENT =================
  router.post("/hospitals/create-with-admin", auth, auth.requireSuperAdmin, sensitiveActionLimiter, createHospitalWithAdmin);
  router.get("/hospitals", auth, getHospitals);
  router.get("/hospitals/:id", auth, auth.requireAdminOrSuperAdmin, getHospitalById);
  router.put("/hospitals/:id", auth, auth.requireSuperAdmin, updateHospital);
  router.patch("/hospitals/:id/status", auth, auth.requireSuperAdmin, updateHospitalStatus);
  router.delete("/hospitals/:id", auth, auth.requireSuperAdmin, deleteHospital);
  router.get("/superadmin/patient-churn", auth, auth.requireSuperAdmin, getPatientChurnEvents);

  // ================= CARETAKERS / OBSERVERS =================
  router.post("/profile/caretakers/invite", auth, createGuardian);
  router.get("/profile/caretakers", auth, getCaretakers);
  router.delete("/profile/caretakers/:id", auth, deleteCaretaker);
  router.get("/profile/caretakers/patients", auth, getCaretakerPatients);
  router.post(
    "/guardians/create",
    auth,
    auth.requireAdminOrSuperAdmin,
    createGuardian
  );
  router.post("/guardian/login", authLimiter, guardianLogin);
  router.post("/guardian/login/mfa", authLimiter, completeMfaLogin("guardian"));
  router.put(
      "/guardian/change-password",
      auth,
      sensitiveActionLimiter,
      changeGuardianPassword
  );

  router.get(
      "/guardian/invitations",
      auth,
      getGuardianInvitations
  );

  router.post(
      "/guardian/invitations/:id/accept",
      auth,
      acceptInvitation
  );
  router.post(
      "/guardian/invitations/:id/reject",
      auth,
      rejectInvitation
  );
  router.get(
      "/guardians",
      auth,
      auth.requireAdminOrSuperAdmin,
      getAllGuardians
  );
  router.patch(
      "/guardians/:id/status",
      auth,
      auth.requireAdminOrSuperAdmin,
      updateGuardianStatus
  );
  router.post(
      "/guardians/:id/resend",
      auth,
      auth.requireAdminOrSuperAdmin,
      resendGuardianCredentials
  );
  router.delete(
      "/guardians/:id",
      auth,
      auth.requireAdminOrSuperAdmin,
      deleteGuardian
  );


  // ================= MEDICATION =================
  router.post("/medications", auth, auth.blockGuardianWrite, addMedication);
  router.get("/medications", auth, getMedications);
  router.get("/today", auth, getTodaySchedule);
  router.get("/doses/history", auth, getDoseHistory);
  router.put("/medications/:id", auth, auth.blockGuardianWrite, updateMedication);
  router.patch("/medications/:id/status", auth, auth.blockGuardianWrite, updateMedicationStatus);
  router.delete("/medications/:id", auth, auth.blockGuardianWrite, deleteMedication);
  router.put("/dose/:doseId/taken", auth, auth.blockGuardianWrite, markAsTaken);
  router.post("/dose/:doseId/verify", auth, auth.blockGuardianWrite, upload.single("file"), verifyWithSelfie);
  router.delete("/dose/:doseId/selfie", auth, auth.blockGuardianWrite, deleteSelfie);

  //====== admin ==========
  router.put("/admin/recover-selfie/:id", auth, auth.requireAdminOrSuperAdmin, recoverSelfie);
  router.delete("/admin/delete-selfie/:id", auth, auth.requireAdminOrSuperAdmin, adminDeleteSelfie);
  router.get("/admin/deleted-selfies", auth, auth.requireAdminOrSuperAdmin, getDeletedSelfies);


  // ================= LOGS ================= 
  // router.post("/logs/take", upload.single("image"), takeMedication);
  // router.get("/logs", getLogs);
  // router.get("/logs/compliance", getCompliance);
  // router.delete("/logs/:id", deleteLog);
  // router.get("/logs/export", exportLogs);


  // ================= REPORTS =================
  router.get("/reports/full-summary-pdf", auth, sensitiveActionLimiter, exportFullHealthSummaryPdf);
  router.post("/reports", auth, auth.blockGuardianWrite, upload.single("file"), uploadReport);
  router.get("/reports", auth, getReports);
  router.get("/reports/type/:type", auth, getReportsByType);
  router.get("/reports/:id", auth, getReportById);
  router.get("/reports/:id/file", auth, downloadReportFile);
  router.put("/reports/:id", auth, auth.blockGuardianWrite, upload.single("file"), updateReport);
  router.delete("/reports/:id", auth, auth.blockGuardianWrite, deleteReport);


  // ================= VITALS =================
  router.get("/vitals/export-pdf", auth, sensitiveActionLimiter, exportVitalsPdf);
  router.get("/vitals", auth, getVitals);
  router.get("/vitals/:id", auth, getVitalById);
  router.put("/vitals/:id", auth, auth.blockGuardianWrite, updateVital);
  router.delete("/vitals/:id", auth, auth.blockGuardianWrite, deleteVital);
  router.post("/vitals/blood-pressure", auth, auth.blockGuardianWrite, addBloodPressure);
  router.post("/vitals/heart-rate", auth, auth.blockGuardianWrite, addHeartRate);
  router.post("/vitals/temperature", auth, auth.blockGuardianWrite, addTemperature);
  router.post("/vitals/sugar", auth, auth.blockGuardianWrite, addSugar);


  // ================= PRESCRIPTIONS =================
  router.post("/prescriptions", auth, auth.blockGuardianWrite, upload.single("file"), addPrescription);
  router.get("/prescriptions", auth, getPrescriptions);
  router.get("/prescriptions/:id", auth, getPrescriptionById);
  router.get("/prescriptions/:id/file", auth, downloadPrescriptionFile);
  router.put("/prescriptions/:id", auth, auth.blockGuardianWrite, upload.single("file"), updatePrescription);
  router.delete("/prescriptions/:id", auth, auth.blockGuardianWrite, deletePrescription);


  // ================= DASHBOARD =================
  router.get("/adherence", auth, getAdherence);

  // ================= NOTIFICATIONS =================
  router.get("/notifications", auth, getNotifications);
  router.put("/notifications/read-all", auth, markAllAsRead);
  router.put("/notifications/:id/read", auth, markAsRead);

  // ================= PAYMENTS (RAZORPAY) =================
  router.post("/payments/create-order", auth, createOrder);
  router.post("/create-order", auth, createOrder);
  router.post("/payments/verify-payment", auth, verifyPayment);
  router.post("/verify-payment", auth, verifyPayment);
  router.post("/payments/webhook", handleWebhook);

  module.exports = router;