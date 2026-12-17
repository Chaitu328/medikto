const bcrypt = require("bcrypt");
const User = require("../models/userModel");
const {
  checkAccountLockout,
  recordFailedLoginAttempt,
  clearFailedLoginAttempts,
  signSessionToken,
} = require("../utils/loginSecurity");
const {
  MFA_ISSUER,
  generateMfaSetup,
  verifyTotpCode,
  generateRecoveryCodes,
  consumeRecoveryCode,
  verifyMfaChallengeToken,
} = require("../utils/mfaSecurity");

// ================= GET MFA STATUS =================
exports.getMfaStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("mfaEnabled mfaRecoveryCodes role").lean();
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({
      success: true,
      mfaEnabled: Boolean(user.mfaEnabled),
      remainingRecoveryCodes: Array.isArray(user.mfaRecoveryCodes) ? user.mfaRecoveryCodes.length : 0,
      mfaRecommended: user.role === "admin" || user.role === "guardian",
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ================= STEP 1: START MFA SETUP (GENERATE QR) =================
exports.setupMfa = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!["admin", "guardian"].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "Authenticator MFA setup is available for Hospital Admin and Guardian accounts.",
      });
    }

    const { secret, encryptedSecret, otpauthUrl, qrCodeDataUrl } = await generateMfaSetup(user);
    user.mfaTempSecretEnc = encryptedSecret;
    await user.save();

    return res.json({
      success: true,
      issuer: MFA_ISSUER,
      manualEntryKey: secret,
      otpauthUrl,
      qrCodeDataUrl,
      message: "Scan this QR code in Google Authenticator, Microsoft Authenticator, or Authy, then verify with a 6-digit code.",
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ================= STEP 2: VERIFY SETUP & ENABLE MFA =================
exports.verifyMfaSetup = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: "6-digit authenticator code is required." });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.mfaTempSecretEnc) {
      return res.status(400).json({
        success: false,
        message: "No pending MFA setup found. Please start MFA setup again.",
      });
    }

    const valid = verifyTotpCode(user.mfaTempSecretEnc, code);
    if (!valid) {
      return res.status(400).json({
        success: false,
        code: "INVALID_MFA_CODE",
        message: "Invalid authenticator code. Please check the 6-digit code and try again.",
      });
    }

    const { plainCodes, hashedCodes } = generateRecoveryCodes(10);

    user.mfaSecretEnc = user.mfaTempSecretEnc;
    user.mfaTempSecretEnc = null;
    user.mfaEnabled = true;
    user.mfaRecoveryCodes = hashedCodes;
    user.mfaFailedAttempts = 0;
    await user.save();

    return res.json({
      success: true,
      mfaEnabled: true,
      recoveryCodes: plainCodes,
      message: "Two-factor authentication enabled successfully. Save your recovery codes in a safe place — they will not be shown again.",
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ================= DISABLE MFA (REQUIRES PASSWORD + CODE/RECOVERY) =================
exports.disableMfa = async (req, res) => {
  try {
    const { password, code, recoveryCode } = req.body;
    if (!password || (!code && !recoveryCode)) {
      return res.status(400).json({
        success: false,
        message: "Current password and an authenticator or recovery code are required to disable MFA.",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.mfaEnabled) {
      return res.status(400).json({ success: false, message: "MFA is not enabled on this account." });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password || "");
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect." });
    }

    let mfaValid = false;
    if (code) {
      mfaValid = verifyTotpCode(user.mfaSecretEnc, code);
    } else if (recoveryCode) {
      const check = consumeRecoveryCode(user.mfaRecoveryCodes, recoveryCode);
      mfaValid = check.matched;
    }

    if (!mfaValid) {
      return res.status(401).json({
        success: false,
        code: "INVALID_MFA_CODE",
        message: "Invalid authenticator or recovery code.",
      });
    }

    user.mfaEnabled = false;
    user.mfaSecretEnc = null;
    user.mfaTempSecretEnc = null;
    user.mfaRecoveryCodes = [];
    user.mfaFailedAttempts = 0;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const newToken = signSessionToken(user);

    return res.json({
      success: true,
      mfaEnabled: false,
      token: newToken,
      message: "Two-factor authentication has been disabled.",
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ================= SUPER ADMIN: RESET MFA FOR AN ADMIN/GUARDIAN =================
exports.resetUserMfa = async (req, res) => {
  try {
    const { id } = req.params;
    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    target.mfaEnabled = false;
    target.mfaSecretEnc = null;
    target.mfaTempSecretEnc = null;
    target.mfaRecoveryCodes = [];
    target.mfaFailedAttempts = 0;
    target.tokenVersion = (target.tokenVersion || 0) + 1;
    await target.save();

    return res.json({
      success: true,
      message: `MFA reset successfully for ${target.email || target._id}. User must re-enroll on next login.`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ================= STEP 2 OF LOGIN: VERIFY TOTP OR RECOVERY CODE =================
exports.completeMfaLogin = (expectedRole) => async (req, res) => {
  try {
    const { mfaToken, code, recoveryCode } = req.body;

    if (!mfaToken || (!code && !recoveryCode)) {
      return res.status(400).json({
        success: false,
        message: "MFA challenge token and an authenticator or recovery code are required.",
      });
    }

    let decoded;
    try {
      decoded = verifyMfaChallengeToken(mfaToken);
    } catch {
      return res.status(401).json({
        success: false,
        code: "MFA_TOKEN_EXPIRED",
        message: "MFA verification session expired. Please sign in again.",
      });
    }

    if (expectedRole && decoded.role !== expectedRole) {
      return res.status(403).json({ success: false, message: "Unauthorized role for this portal." });
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.mfaEnabled || !user.mfaSecretEnc) {
      return res.status(401).json({
        success: false,
        message: "MFA session is invalid. Please sign in again.",
      });
    }

    // Check account lockout
    if (checkAccountLockout(user, res)) {
      return;
    }

    let verified = false;
    let usedRecoveryCode = false;

    if (code) {
      verified = verifyTotpCode(user.mfaSecretEnc, code);
    } else if (recoveryCode) {
      const check = consumeRecoveryCode(user.mfaRecoveryCodes, recoveryCode);
      if (check.matched) {
        verified = true;
        usedRecoveryCode = true;
        user.mfaRecoveryCodes = check.remainingCodes;
      }
    }

    if (!verified) {
      user.mfaFailedAttempts = (user.mfaFailedAttempts || 0) + 1;
      const attemptInfo = await recordFailedLoginAttempt(user);
      if (attemptInfo.locked) {
        res.set("Retry-After", String(attemptInfo.lockDurationSeconds));
        return res.status(423).json({
          success: false,
          code: "ACCOUNT_LOCKED",
          retryAfterSeconds: attemptInfo.lockDurationSeconds,
          message: `Too many failed verification attempts. Account locked for ${attemptInfo.lockDurationMinutes} minutes.`,
        });
      }
      return res.status(401).json({
        success: false,
        code: "INVALID_MFA_CODE",
        message: "Invalid authenticator or recovery code.",
      });
    }

    // Success: reset lockout counters, rotate tokenVersion, issue full session JWT
    clearFailedLoginAttempts(user);
    user.mfaFailedAttempts = 0;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const token = signSessionToken(user);

    return res.json({
      success: true,
      message: expectedRole === "guardian" ? "Guardian login successful" : "Login successful",
      mustChangePassword: Boolean(user.mustChangePassword),
      usedRecoveryCode,
      remainingRecoveryCodes: Array.isArray(user.mfaRecoveryCodes) ? user.mfaRecoveryCodes.length : 0,
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        hospital: user.hospital,
        accountStatus: user.accountStatus,
        mfaEnabled: true,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
