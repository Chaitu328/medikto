const admin = require("firebase-admin");

/**
 * Free Firebase App Check verification middleware (Play Integrity / App Attest).
 *
 * Runs in log-only mode by default (APP_CHECK_ENFORCE !== "true") so debug/sideloaded
 * builds continue to work until Play Integrity is configured in Firebase Console.
 * Set APP_CHECK_ENFORCE=true in Backend/.env once the Play Store release is live.
 */
async function verifyAppCheck(req, res, next) {
  const enforce = process.env.APP_CHECK_ENFORCE === "true";
  const appCheckToken = req.header("X-Firebase-AppCheck");

  if (!appCheckToken) {
    if (enforce) {
      return res.status(401).json({
        success: false,
        code: "APP_CHECK_REQUIRED",
        message: "App attestation token is missing. Please update or reinstall the official Medikto app.",
      });
    }
    if (process.env.NODE_ENV !== "test") {
      console.warn(`[AppCheck][log-only] Missing X-Firebase-AppCheck header on ${req.originalUrl || req.path}`);
    }
    return next();
  }

  try {
    const appCheckClaims = await admin.appCheck().verifyToken(appCheckToken);
    req.appCheck = appCheckClaims;
    return next();
  } catch (err) {
    if (enforce) {
      return res.status(401).json({
        success: false,
        code: "APP_CHECK_INVALID",
        message: "App attestation verification failed.",
      });
    }
    if (process.env.NODE_ENV !== "test") {
      console.warn(`[AppCheck][log-only] Token verification failed on ${req.originalUrl || req.path}: ${err.message}`);
    }
    return next();
  }
}

module.exports = { verifyAppCheck };
