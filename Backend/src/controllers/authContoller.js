const jwt = require("jsonwebtoken");
const admin = require("firebase-admin");
const User = require("../models/userModel");
const CaretakerInvite = require("../models/caretakerInviteModel");
const { sendInviteEmail, sendGuardianCredentials } = require("../utils/emailHelper");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const {
  checkAccountLockout,
  recordFailedLoginAttempt,
  clearFailedLoginAttempts,
  signSessionToken,
} = require("../utils/loginSecurity");
const {
  BCRYPT_ROUNDS,
  validatePassword,
  appendPasswordHistory,
  generateStrongTempPassword,
} = require("../utils/passwordPolicy");
const { signMfaChallengeToken } = require("../utils/mfaSecurity");
const { recordAbuseEvent } = require("../middlewares/rateLimiter");

// ================= VERIFY OTP / FIREBASE LOGIN =================
exports.verifyOTP = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Firebase ID Token is required" });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    const phone = decodedToken.phone_number;

    if (!phone) {
      return res.status(400).json({ message: "Invalid Firebase token: phone number not found" });
    }

    let user = await User.findOne({ phone });

    if (!user) {
      return res.status(400).json({
        message: "This phone number is not registered. Please sign up first."
      });
    } else {
      user.isVerified = true;
      if (user.bloodGroup === "" || user.bloodGroup === null) {
        user.bloodGroup = undefined;
      }
      await user.save();
    }

    // Check for pending caretaker invitations
    await linkPendingCaretakerInvites(user);

    console.log("===============");
console.log("Calling linkPendingCaretakerInvites");
console.log(user.phone);
console.log(user.role);
console.log("===============");

    // Generate App JWT Token
    const appToken = signSessionToken(user);

    res.json({
      success: true,
      message: "Login successful",
      token: appToken,
      user
    });

  } catch (err) {
    console.error("Firebase ID Token verification failed:", err.message);
    res.status(401).json({ error: "Authentication failed: " + err.message });
  }
};

// ================= REGISTER USER =================
exports.register = async (req, res) => {
  try {
    const { full_name, mobile_number, email, token } = req.body;

    // Enforce server-side OTP verification via Firebase Phone Auth ID token
    if (!token || typeof token !== "string" || !token.trim()) {
      return res.status(400).json({
        success: false,
        code: "OTP_VERIFICATION_REQUIRED",
        message: "OTP verification token is required to complete registration."
      });
    }

    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(token.trim(), true);
    } catch (verifyErr) {
      return res.status(401).json({
        success: false,
        code: "INVALID_OTP_TOKEN",
        message: "Invalid or expired OTP verification token. Please verify your phone number again."
      });
    }

    const verifiedPhone = decodedToken.phone_number;
    const signInProvider = decodedToken.firebase?.sign_in_provider;

    if (!verifiedPhone || (signInProvider && signInProvider !== "phone")) {
      return res.status(401).json({
        success: false,
        code: "INVALID_OTP_TOKEN",
        message: "Phone OTP verification is required before registering an account."
      });
    }

    // Ensure OTP verification is fresh (within 15 minutes) to prevent token replay
    const maxOtpAgeSeconds = Number(process.env.OTP_TOKEN_MAX_AGE_SECONDS) || 900;
    if (decodedToken.auth_time) {
      const tokenAgeSeconds = Math.floor(Date.now() / 1000) - decodedToken.auth_time;
      if (tokenAgeSeconds > maxOtpAgeSeconds) {
        return res.status(401).json({
          success: false,
          code: "OTP_EXPIRED",
          message: "OTP verification has expired. Please request a new OTP."
        });
      }
    }

    // If client supplied a phone number in body, ensure it matches the OTP-verified phone number
    const submittedPhone = mobile_number || req.body.phone;
    if (submittedPhone) {
      const normalizeDigits = (val) => String(val).replace(/\D/g, "");
      const submittedDigits = normalizeDigits(submittedPhone);
      const verifiedDigits = normalizeDigits(verifiedPhone);
      if (
        submittedDigits &&
        verifiedDigits &&
        submittedDigits !== verifiedDigits &&
        !verifiedDigits.endsWith(submittedDigits)
      ) {
        return res.status(400).json({
          success: false,
          code: "PHONE_MISMATCH",
          message: "Submitted phone number does not match the OTP-verified phone number."
        });
      }
    }

    const phone = verifiedPhone;

    const name = String(full_name || req.body.firstName || req.body.name || "").trim();
    if (!name || name.length < 2 || name.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name is required and must be between 2 and 100 characters."
      });
    }

    const normalizedEmail = email ? String(email).trim().toLowerCase() : undefined;
    if (normalizedEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (normalizedEmail.length > 120 || !emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email address."
        });
      }
    }

    // Check if user already exists by phone, Firebase UID, or email (prevents duplicate accounts)
    const duplicateClauses = [
      { phone },
      ...(decodedToken.uid ? [{ firebaseUid: decodedToken.uid }] : []),
      ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
    ];
    let user = await User.findOne({ $or: duplicateClauses });
    if (user) {
      const msg =
        normalizedEmail && user.email === normalizedEmail && user.phone !== phone
          ? "An account with this email address already exists. Please log in."
          : "User with this phone number already exists. Please log in.";
      return res.status(400).json({ success: false, message: msg });
    }

    // Create the user with consent record (role is always hardcoded to "patient")
    const termsAccepted = req.body.termsAccepted === true || req.body.termsAccepted === "true";
    const privacyPolicyAccepted = req.body.privacyPolicyAccepted === true || req.body.privacyPolicyAccepted === "true";
    const termsVersion = req.body.termsVersion || "1.0";
    const privacyPolicyVersion = req.body.privacyPolicyVersion || "1.0";

    user = await User.create({
      phone,
      firebaseUid: decodedToken.uid,
      firstName: name,
      email: normalizedEmail,
      role: "patient",
      authProvider: "phone",
      isVerified: true,
      termsAccepted: termsAccepted,
      privacyPolicyAccepted: privacyPolicyAccepted,
      consentTimestamp: (termsAccepted && privacyPolicyAccepted) ? new Date() : undefined,
      termsVersion: termsVersion,
      privacyPolicyVersion: privacyPolicyVersion,
      accountStatus: "active"
    });

    recordAbuseEvent("registration", {
      path: req.originalUrl || "/api/auth/register",
      ip: req.ip || "unknown",
    });

    // If caretaker details are provided during patient registration
    const { caretakerEmail, caretakerName, caretakerRelation, caretakerPhone } = req.body;
    if (caretakerEmail && caretakerName) {
      try {
        let caretaker = await User.findOne({ email: caretakerEmail.trim().toLowerCase() });
        const temporaryPassword = generateStrongTempPassword(16);
        if (!caretaker) {
          const hashedPassword = await bcrypt.hash(temporaryPassword, BCRYPT_ROUNDS);
          caretaker = await User.create({
            firstName: caretakerName,
            email: caretakerEmail.trim().toLowerCase(),
            phone: caretakerPhone || undefined,
            password: hashedPassword,
            role: "guardian",
            isVerified: true,
            mustChangePassword: true,
            isFirstLogin: true,
            accountStatus: "pending"
          });
        }
        await CaretakerInvite.create({
          patientId: user._id,
          caretakerId: caretaker._id,
          email: caretakerEmail.trim().toLowerCase(),
          phone: caretakerPhone || null,
          relation: caretakerRelation || "Caretaker",
          status: "pending"
        });
        await sendGuardianCredentials(
          caretakerEmail.trim().toLowerCase(),
          caretakerName,
          name,
          temporaryPassword,
          caretakerRelation || "Caretaker"
        );
      } catch (inviteErr) {
        console.error("Caretaker invite dispatch failed during signup:", inviteErr.message);
      }
    }

    // Check for pending caretaker invitations
    await linkPendingCaretakerInvites(user);

    // Generate App JWT Token
    const appToken = signSessionToken(user);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token: appToken,
      user
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= LINK PENDING CARETAKER INVITATIONS =================
async function linkPendingCaretakerInvites(user) {
  try {
    // Only link caretaker invitations if the user registering/logging in is a guardian.
    // This prevents patient accounts (role 'user') from being converted into caretakers.
    if (user.role !== "guardian") {
      return;
    }

    console.log("Inside linkPendingCaretakerInvites");
    console.log(user.phone);

    const queryConditions = [
      { phone: user.phone },
      { email: user.phone }
    ];

    if (user.email) {
      queryConditions.push({
        email: user.email.toLowerCase().trim()
      });
    }

    const invites = await CaretakerInvite.find({
      $or: queryConditions,
      status: "pending"
    });

    console.log("Invites Found");
    console.log(invites);
    console.log("Invite Count:", invites.length);

    if (invites.length > 0) {
      user.role = "guardian";

      if (!user.guardianFor) {
        user.guardianFor = [];
      }

      for (const invite of invites) {

        const alreadyExists = user.guardianFor.some(
          id => id.toString() === invite.patientId.toString()
        );

        console.log("Already Exists:", alreadyExists);

        if (!alreadyExists) {
          user.guardianFor.push(invite.patientId);
        }

        invite.status = "accepted";
        await invite.save();
      }

      console.log("Saving User...");
      await user.save();

      console.log("Saved Successfully");
      console.log(user);
    }

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ================= DELETE ADMIN =================
exports.deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await User.findById(id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    if (admin.role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "Selected user is not an admin",
      });
    }

    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Admin deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
}

// ================= HOSPITAL ADMIN LOGIN =================
exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const cleanEmail = String(email).trim().toLowerCase();

    // 1. Find user by normalized email
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    // 2. Check if account is temporarily locked due to brute-force attempts
    if (checkAccountLockout(user, res)) {
      return;
    }

    // 3. Compare password
    const isPasswordMatch = await bcrypt.compare(password, user.password || "");
    if (!isPasswordMatch) {
      const attemptInfo = await recordFailedLoginAttempt(user);
      if (attemptInfo.locked) {
        res.set("Retry-After", String(attemptInfo.lockDurationSeconds));
        return res.status(423).json({
          success: false,
          code: "ACCOUNT_LOCKED",
          retryAfterSeconds: attemptInfo.lockDurationSeconds,
          message: `Too many failed login attempts. Account locked for ${attemptInfo.lockDurationMinutes} minutes.`,
        });
      }
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // 4. Check if user is admin
    if (user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    if (!user.isVerified || user.accountStatus === "disabled") {
      return res.status(403).json({
        success: false,
        message: "Your account has been disabled. Please contact the Super Admin.",
      });
    }

    // 5. If MFA is enabled, issue a short-lived MFA challenge token (step 2 required)
    if (user.mfaEnabled && user.mfaSecretEnc) {
      clearFailedLoginAttempts(user);
      await user.save();
      const mfaToken = signMfaChallengeToken(user);
      return res.json({
        success: true,
        mfaRequired: true,
        mfaToken,
        message: "Enter the 6-digit code from your authenticator app to complete sign in.",
      });
    }

    // 6. Clear failed attempts & rotate tokenVersion to invalidate all previously issued tokens
    clearFailedLoginAttempts(user);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    // 7. Generate fresh JWT token bound to the new tokenVersion
    const token = signSessionToken(user);

    res.json({
      success: true,
      message: "Login successful",
      mustChangePassword: Boolean(user.mustChangePassword),
      mfaSetupRequired: !user.mfaEnabled,
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        hospital: user.hospital,
        mfaEnabled: Boolean(user.mfaEnabled)
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= CHANGE ADMIN PASSWORD =================
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Old password and new password are required" });
    }

    // 1. Find logged-in admin
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // 2. Verify old password
    const isPasswordMatch = await bcrypt.compare(oldPassword, user.password || "");
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: "Old password is incorrect" });
    }

    // 3. Enforce strong server-side password policy & history
    const policyCheck = await validatePassword(newPassword, {
      user,
      currentPasswordHash: user.password,
      passwordHistory: user.passwordHistory,
    });
    if (!policyCheck.valid) {
      return res.status(400).json({
        success: false,
        code: policyCheck.code,
        message: policyCheck.message,
        errors: policyCheck.errors,
      });
    }

    // 4. Hash new password and record previous hash in history
    const hashedNewPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

    // 5. Update password and rotate tokenVersion to invalidate all existing sessions
    user.passwordHistory = appendPasswordHistory(user.passwordHistory, user.password);
    user.password = hashedNewPassword;
    user.mustChangePassword = false;
    user.isFirstLogin = false;
    user.passwordChangedAt = new Date();
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const newToken = signSessionToken(user);

    res.json({
      success: true,
      message: "Password changed successfully",
      token: newToken
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= DISABLE / ENABLE ADMIN =================
exports.toggleAdminStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isVerified } = req.body;

    const admin = await User.findById(id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    if (admin.role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "Selected user is not an admin",
      });
    }

    admin.isVerified = isVerified;
    if (!isVerified) {
      admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    }
    await admin.save();

    res.json({
      success: true,
      message: `Admin ${isVerified ? "enabled" : "disabled"} successfully`,
      data: admin,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ================= DELETE ADMIN =================
exports.deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await User.findById(id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    if (admin.role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "Selected user is not an admin",
      });
    }

    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Admin deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ================= CHECK PHONE NUMBER REGISTERED =================
exports.checkPhone = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ message: "Phone number is required" });
    }
    const user = await User.findOne({ phone });
    return res.json({
      exists: !!user,
      message: user ? "User is already registered" : "Phone number is not registered"
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ================= GOOGLE AUTHENTICATION (REGISTRATION ONLY) =================
exports.googleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Firebase ID Token is required for Google registration"
      });
    }

    // 1. Verify Firebase ID Token via Firebase Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { uid, email, name, picture } = decodedToken;

    if (!uid) {
      return res.status(400).json({
        success: false,
        message: "Invalid Firebase token: UID not found"
      });
    }

    const normalizedEmail = email ? email.trim().toLowerCase() : null;

    // 2. Identify if user already exists (by firebaseUid OR matching email)
    let user = await User.findOne({
      $or: [
        { firebaseUid: uid },
        ...(normalizedEmail ? [{ email: normalizedEmail }] : [])
      ]
    });

    // 3. Existing User Flow: Block Google login, instruct user to use Phone OTP login
    if (user) {
      return res.status(400).json({
        success: false,
        isNewUser: false,
        message: "This Google account is already registered. Please log in using your registered mobile number and OTP."
      });
    }

    // 4. New Google User -> Return prompt for explicit consent & account completion with phone number
    return res.json({
      success: true,
      isNewUser: true,
      message: "Google verification successful. Please complete your mobile number verification.",
      firebaseUid: uid,
      email: normalizedEmail,
      name: name || "Medikto User",
      picture: picture || null
    });

  } catch (err) {
    console.error("Google Auth Firebase ID Token verification error:", err.message);
    return res.status(401).json({
      success: false,
      message: "Unable to verify Google account. Please try again.",
      error: err.message
    });
  }
};

// ================= COMPLETE GOOGLE REGISTRATION (WITH EXPLICIT CONSENT & MANDATORY PHONE) =================
exports.completeGoogleRegistration = async (req, res) => {
  try {
    const {
      token,
      fullName,
      phone,
      termsAccepted,
      privacyPolicyAccepted,
      termsVersion,
      privacyPolicyVersion
    } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Firebase ID Token is required"
      });
    }

    if (!phone || !phone.trim()) {
      return res.status(400).json({
        success: false,
        message: "Mobile phone number is mandatory for registration."
      });
    }

    const normalizedPhone = phone.trim();

    // 1. Verify consent
    const hasConsented = (termsAccepted === true || termsAccepted === "true") &&
                         (privacyPolicyAccepted === true || privacyPolicyAccepted === "true");

    if (!hasConsented) {
      return res.status(400).json({
        success: false,
        message: "Please agree to the Terms & Conditions and Privacy Policy to continue."
      });
    }

    // 2. Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { uid, email, name, picture } = decodedToken;

    const normalizedEmail = email ? email.trim().toLowerCase() : null;

    // 3. Double check if user already exists by Google UID or email
    let existingUser = await User.findOne({
      $or: [
        { firebaseUid: uid },
        ...(normalizedEmail ? [{ email: normalizedEmail }] : [])
      ]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This Google account is already registered. Please log in using your registered mobile number."
      });
    }

    // Check if phone number is already registered
    const phoneUser = await User.findOne({ phone: normalizedPhone });
    if (phoneUser) {
      return res.status(400).json({
        success: false,
        message: "This phone number is already registered with an account. Please log in."
      });
    }

    // 4. Create new user with explicit consent record
    const user = await User.create({
      firstName: fullName || name || "Medikto User",
      email: normalizedEmail || undefined,
      phone: normalizedPhone,
      profilePic: picture || undefined,
      role: "patient",
      authProvider: "google",
      firebaseUid: uid,
      isVerified: true,
      termsAccepted: true,
      privacyPolicyAccepted: true,
      consentTimestamp: new Date(),
      termsVersion: termsVersion || "1.0",
      privacyPolicyVersion: privacyPolicyVersion || "1.0",
      accountStatus: "active"
    });

    // Link any pending caretaker invites
    await linkPendingCaretakerInvites(user);

    // Generate App JWT Token
    const appToken = signSessionToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token: appToken,
      user
    });

  } catch (err) {
    console.error("Complete Google Registration Error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to create your account. Please try again.",
      error: err.message
    });
  }
};

// ================= LOGOUT & SESSION INVALIDATION =================
exports.logout = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      return res.status(400).json({ success: false, message: "User identity missing from session" });
    }

    const now = new Date();
    // Update User model (patients, hospital admins, guardians) and rotate tokenVersion
    let updated = await User.findByIdAndUpdate(userId, {
      $set: { lastLogoutAt: now },
      $inc: { tokenVersion: 1 },
    });

    // If not found in User, update SuperAdmin model
    if (!updated) {
      const SuperAdmin = require("../models/SuperadminModel");
      await SuperAdmin.findByIdAndUpdate(userId, {
        $set: { lastLogoutAt: now },
        $inc: { tokenVersion: 1 },
      });
    }

    return res.json({
      success: true,
      message: "Logged out successfully. Session invalidated."
    });
  } catch (err) {
    console.error("Logout Error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to process logout",
      error: err.message
    });
  }
};
