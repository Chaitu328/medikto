const mongoose = require("mongoose");
const User = require("../models/userModel");
const Hospital = require("../models/hospitalModel");
const Medication = require("../models/medicationModel");
const Dose = require("../models/doseModel");
const Vitals = require("../models/vitalsModel");
const Report = require("../models/reportModel");
const Prescription = require("../models/prescriptionModel");
const Log = require("../models/logModel");
const Notification = require("../models/notificationModel");
const HospitalLinkOTP = require("../models/hospitalLinkOtpModel");
const PatientChurnEvent = require("../models/patientChurnModel");
const OTP = require("../models/authModel");
const {
  uploadBufferToS3,
  generateAvatarKey,
  resolveFileUrl,
  deleteS3Object,
  deleteS3Prefix,
} = require("../config/s3");
const { delCache, invalidateUserDoseCache } = require("../utils/cache");
const CaretakerInvite = require("../models/caretakerInviteModel");
const { sendInviteEmail } = require("../utils/emailHelper");
const { sendPushNotification } = require("../utils/notificationHelper");
const { buildPatientListFilter } = require("../utils/accessControl");
const { getEffectiveSubscription } = require("./subscriptionController");
const bcrypt = require("bcrypt");



exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: "hospital",
        select: "name email phone address",
      })
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const userObj = user.toObject();
    if (userObj.profilePic) {
      userObj.profilePic = await resolveFileUrl(userObj.profilePic);
    }

    const effective = getEffectiveSubscription(user);
    userObj.subscription = effective.plan;
    userObj.subscriptionDetails = {
      plan: effective.plan,
      status: effective.status,
      isPremium: effective.isPremium,
      trialUsed: effective.trialUsed,
      canClaimTrial: effective.canClaimTrial,
      trialStart: effective.trialStart,
      trialEnd: effective.trialEnd,
      subscriptionStart: effective.subscriptionStart,
      subscriptionEnd: effective.subscriptionEnd,
    };

    return res.status(200).json(userObj);

  } catch (err) {
    return res.status(500).json({
      error: err.message,
    });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const query = await buildPatientListFilter(req, req.query.patientId);

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    // Find the current admin's hospital ID
    let hospitalId;
    if (req.user) {
      const admin = await User.findById(req.user.id);
      if (admin && admin.hospital) {
        hospitalId = admin.hospital;
      } else {
        const Hospital = require("../models/hospitalModel");
        const hosp = await Hospital.findOne({ adminId: req.user.id });
        if (hosp) hospitalId = hosp._id;
      }
    }

    // Precompute guardian count per patient so User Management drawer shows accurate counts
    const guardianCountMap = {};
    for (const u of users) {
      if (u.role === "guardian" && Array.isArray(u.guardianFor)) {
        for (const pId of u.guardianFor) {
          const key = pId?.toString();
          if (key) guardianCountMap[key] = (guardianCountMap[key] || 0) + 1;
        }
      }
    }

    // Convert users to plain JS objects so we can add custom properties
    const usersJson = [];
    const HospitalLinkOTP = require("../models/hospitalLinkOtpModel");

    for (const u of users) {
      const uObj = u.toObject();
      if (uObj.profilePic) {
        uObj.profilePic = await resolveFileUrl(uObj.profilePic);
      }

      const effective = getEffectiveSubscription(u);
      uObj.subscription = effective.plan;
      uObj.subscriptionDetails = {
        plan: effective.plan,
        status: effective.status,
        isPremium: effective.isPremium,
        trialUsed: effective.trialUsed,
        subscriptionStart: effective.subscriptionStart,
        subscriptionEnd: effective.subscriptionEnd,
        trialStart: effective.trialStart,
        trialEnd: effective.trialEnd,
        grantType: u.subscriptionDetails?.grantType,
        grantedAt: u.subscriptionDetails?.grantedAt,
        durationDays: u.subscriptionDetails?.durationDays,
        totalAmountPaid: u.subscriptionDetails?.totalAmountPaid || 0,
        lastPaymentAmount: u.subscriptionDetails?.lastPaymentAmount || 0,
        lastPaymentAt: u.subscriptionDetails?.lastPaymentAt || null,
      };
      uObj.guardianCount = guardianCountMap[u._id.toString()] || 0;
      uObj.patientCount = Array.isArray(u.guardianFor) ? u.guardianFor.length : 0;
      if (hospitalId && uObj.phone) {
        // Find if there is an active OTP for this patient & hospital
        const linkOtp = await HospitalLinkOTP.findOne({
          phone: uObj.phone,
          ...(hospitalId ? { hospitalId: hospitalId } : {}),
          expiresAt: { $gt: new Date() }
        });
        if (linkOtp) {
          uObj.otpCode = linkOtp.otp; // Attach OTP
          uObj.linkCreatedAt = linkOtp.createdAt;
          uObj.linkExpiresAt = linkOtp.expiresAt;
          uObj.isPendingConnection = true;
        }
      }
      usersJson.push(uObj);
    }

    res.status(200).json({
      success: true,
      count: usersJson.length,
      users: usersJson,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const {
      firstName,
      phone,
      email,
      age,
      gender,
      bloodGroup,
      height,
      weight
    } = req.body;

    let profilePic;

    // upload image to S3
    if (req.file) {
      const s3Key = generateAvatarKey(req.user.id, req.file.originalname);
      await uploadBufferToS3(
        req.file.buffer,
        s3Key,
        req.file.mimetype || "image/jpeg"
      );
      profilePic = s3Key;
    }

    const updateData = {};

    if (firstName !== undefined) updateData.firstName = firstName.trim();
    if (phone !== undefined) updateData.phone = phone.trim();
    if (email !== undefined) updateData.email = email && email.trim().length > 0 ? email.trim().toLowerCase() : null;
    if (age !== undefined) {
      const parsedAge = parseInt(age, 10);
      updateData.age = !isNaN(parsedAge) && parsedAge > 0 ? parsedAge : null;
    }
    if (gender !== undefined) {
      const g = gender.trim().toLowerCase();
      updateData.gender = ["male", "female", "other"].includes(g) ? g : null;
    }
    if (bloodGroup !== undefined) {
      const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
      const bg = bloodGroup.trim().toUpperCase();
      updateData.bloodGroup = validBloodGroups.includes(bg) ? bg : null;
    }
    if (height !== undefined) {
      const parsedHeight = parseFloat(height);
      updateData.height = !isNaN(parsedHeight) && parsedHeight > 0 ? parsedHeight : null;
    }
    if (weight !== undefined) {
      const parsedWeight = parseFloat(weight);
      updateData.weight = !isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : null;
    }

    if (profilePic) updateData.profilePic = profilePic;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true }
    ).select("-password");

    const userObj = user ? user.toObject() : {};
    if (userObj.profilePic) {
      userObj.profilePic = await resolveFileUrl(userObj.profilePic);
    }

    res.json(userObj);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



exports.addFamilyMember = async (req, res) => {
  try {
    const { name, relation, age } = req.body;

    if (!name || !relation) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const user = await User.findById(req.user.id);

    user.familyMembers.push({ name, relation, age });

    await user.save();

    res.json(user.familyMembers);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// exports.updateSubscription = async (req, res) => {
//   try {
//     const { plan } = req.body;

//     if (!["free", "basic", "premium"].includes(plan)) {
//       return res.status(400).json({ message: "Invalid plan" });
//     }

//     const user = await User.findByIdAndUpdate(
//       req.user.id,
//       { subscription: plan },
//       { new: true }
//     ).select("-password");

//     res.json({
//       message: "Subscription updated",
//       subscription: user.subscription
//     });

//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };


exports.updateSubscription = async (req, res) => {
  try {
    const { plan, userId } = req.body;

    // Validate plan
    if (!["free", "basic", "premium"].includes(plan)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription plan",
      });
    }

    // Update subscription without token
    const user = await User.findByIdAndUpdate(
      userId,
      { subscription: plan },
      { new: true }
    ).select("-password");

    // User not found
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Subscription updated successfully",
      subscription: user.subscription,
      data: user,
    });

  } catch (err) {
    console.log("SUBSCRIPTION UPDATE ERROR:", err.message);

    res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

// ================= PATIENT: GET CONNECTED HOSPITALS =================
exports.getConnectedHospitals = async (req, res) => {
  try {
    const patientId = req.user.id;
    const patient = await User.findById(patientId).populate("hospitals");
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }
    res.json(patient.hospitals || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= PATIENT: UNLINK/DISCONNECT HOSPITAL =================
exports.unlinkHospital = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { hospitalId } = req.params;

    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Fetch hospital name for clear notification
    const hospital = await Hospital.findById(hospitalId);
    const hospitalName = hospital ? hospital.name : "the hospital";

    // Remove hospitalId from array
    patient.hospitals = (patient.hospitals || []).filter(
      (id) => id.toString() !== hospitalId
    );
    await patient.save();

    // Trigger push notification to patient
    try {
      await sendPushNotification(
        patient._id,
        "Hospital Disconnected",
        `You have successfully disconnected from ${hospitalName}.`,
        {
          type: "HOSPITAL_UNLINK",
          hospitalId: hospitalId.toString(),
          hospitalName
        }
      );
    } catch (notifErr) {
      console.error("FCM dispatch skipped in unlinkHospital:", notifErr.message);
    }

    res.json({
      success: true,
      message: `Successfully disconnected from ${hospitalName}`
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= PATIENT: UPDATE FCM TOKEN =================
exports.updateFCMToken = async (req, res) => {
  try {
    const { fcmToken, timezone } = req.body;
    const userId = req.user.id;

    if (!fcmToken) {
      return res.status(400).json({ message: "FCM token is required" });
    }

    const updateFields = { fcmToken };
    if (timezone) {
      updateFields.timezone = timezone;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updateFields,
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      success: true,
      message: "FCM token updated successfully",
      fcmToken: user.fcmToken
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= PATIENT: INVITE CARETAKER =================
exports.inviteCaretaker = async (req, res) => {
  try {
    const { email, relation, phone, name, password } = req.body;
    const patientId = req.user.id;

    if (!email) {
      return res.status(400).json({ message: "Caretaker email is required" });
    }

    if (!name) {
      return res.status(400).json({ message: "Caretaker name is required" });
    }

    if (!password) {
      return res.status(400).json({ message: "Caretaker password is required" });
    }

    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Enforce Premium subscription for patient self-service carer nomination
    const { isPremium } = getEffectiveSubscription(patient);
    if (!isPremium) {
      return res.status(403).json({
        success: false,
        code: "PREMIUM_REQUIRED",
        message: "Carer/Guardian nomination is available exclusively for Premium members. Please upgrade to unlock caretaker invitations."
      });
    }

    // Find or create caretaker user document
    let caretaker = await User.findOne({ email: email.trim().toLowerCase() });
    if (!caretaker) {
      const hashedPassword = await bcrypt.hash(password, 10);
      caretaker = await User.create({
        firstName: name,
        email: email.trim().toLowerCase(),
        phone: phone || undefined,
        password: hashedPassword,
        role: "guardian",
        isVerified: true,
        accountStatus: "pending"
      });
    }

    // Create the invite
    const invite = await CaretakerInvite.create({
      patientId,
      caretakerId: caretaker._id,
      email: email.trim().toLowerCase(),
      relation: relation || "Caretaker",
      phone: phone || null,
      status: "pending"
    });

    // Send invitation email
    await sendInviteEmail(email.trim().toLowerCase(), patient.firstName || "Medikto Patient", relation || "Caretaker");

    res.json({
      success: true,
      message: "Caretaker invitation sent successfully",
      invite
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= PATIENT: GET CARETAKERS =================
exports.getCaretakers = async (req, res) => {
  try {
    const patientId = req.user.id;
    if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: "Invalid patient ID" });
    }
    const patientObjectId = new mongoose.Types.ObjectId(patientId);
    
    // Find all accepted caretaker invites for this patient
    const invites = await CaretakerInvite.find({
      patientId: patientObjectId,
      status: "accepted"
    }).populate("caretakerId", "-password");

    const acceptedCaretakers = invites
      .filter(inv => inv.caretakerId)
      .map(inv => {
        const cObj = inv.caretakerId.toObject();
        cObj.relation = inv.relation || "Guardian";
        cObj.inviteId = inv._id;
        return cObj;
      });

    // Also include any caretakers in guardianFor not covered by invites
    const existingIds = new Set(acceptedCaretakers.map(c => c._id.toString()));
    const otherGuardians = await User.find({
      role: "guardian",
      guardianFor: patientObjectId,
      _id: { $nin: Array.from(existingIds).map(id => new mongoose.Types.ObjectId(id)) }
    }).select("-password");

    otherGuardians.forEach(g => {
      const gObj = g.toObject();
      gObj.relation = "Guardian";
      acceptedCaretakers.push(gObj);
    });

    // Find all pending invites
    const pendingInvites = await CaretakerInvite.find({
      patientId: patientObjectId,
      status: "pending"
    });

    res.json({
      caretakers: acceptedCaretakers,
      pendingInvites
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= PATIENT: DELETE/REVOKE CARETAKER ACCESS =================
exports.deleteCaretaker = async (req, res) => {
  try {
    const patientId = req.user.id;
    const { id } = req.params; // Caretaker user ID or invite ID

    if (!id) {
      return res.status(400).json({ message: "Caretaker or invite ID is required" });
    }

    const patientObjectId = new mongoose.Types.ObjectId(patientId);
    const targetObjectId = mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : null;

    // Delete any invite linking this patient to this caretaker or matching invite ID
    if (targetObjectId) {
      await CaretakerInvite.deleteMany({
        patientId: patientObjectId,
        $or: [
          { _id: targetObjectId },
          { caretakerId: targetObjectId }
        ]
      });

      // Also remove patientId from caretaker's guardianFor list
      const caretaker = await User.findById(targetObjectId);
      if (caretaker) {
        caretaker.guardianFor = (caretaker.guardianFor || []).filter(
          (pId) => pId.toString() !== patientId
        );
        await caretaker.save();
      }
    }

    res.json({
      success: true,
      message: "Caretaker access revoked successfully"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= GUARDIAN: GET MONITORED PATIENTS =================
exports.getCaretakerPatients = async (req, res) => {
  try {
    const guardianId = req.user.id;
    const guardian = await User.findById(guardianId).populate("guardianFor", "-password");
    if (!guardian) {
      return res.status(404).json({ message: "Guardian not found" });
    }

    res.json(guardian.guardianFor || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= PATIENT / USER: DELETE ACCOUNT =================
exports.deleteProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const patientObjectId = new mongoose.Types.ObjectId(userId);

    // 1. Verify user exists
    const user = await User.findById(patientObjectId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const userPhone = user.phone;

    // 2. Purge private S3 objects partitioned under this user
    try {
      await deleteS3Prefix(`patients/${userId}/`);
      await deleteS3Prefix(`users/${userId}/`);
      if (user.profilePic) {
        await deleteS3Object(user.profilePic);
      }
    } catch (s3Err) {
      console.error(`[deleteProfile] S3 purge error for user ${userId}:`, s3Err.message);
    }

    // 3. Delete all dependent medical and core records
    await Promise.all([
      Medication.deleteMany({ user: patientObjectId }),
      Dose.deleteMany({ user: patientObjectId }),
      Vitals.deleteMany({ user: patientObjectId }),
      Report.deleteMany({ user: patientObjectId }),
      Prescription.deleteMany({ user: patientObjectId }),
      Log.deleteMany({ user: patientObjectId }),
      Notification.deleteMany({
        $or: [
          { user: patientObjectId },
          { "data.patientId": userId.toString() },
          { "data.userId": userId.toString() }
        ]
      }),
      CaretakerInvite.deleteMany({
        $or: [
          { patientId: patientObjectId },
          { caretakerId: patientObjectId },
          { createdBy: patientObjectId }
        ]
      }),
    ]);

    // 4. Remove this user from any other caretakers' guardianFor array
    await User.updateMany(
      { guardianFor: patientObjectId },
      { $pull: { guardianFor: patientObjectId } }
    );

    // 5. If user was hospital admin, unlink adminId on the hospital
    if (user.role === "admin") {
      await Hospital.updateMany(
        { adminId: patientObjectId },
        { $unset: { adminId: 1 } }
      );
    }

    // 6. Clean temporary OTPs for user's phone if present
    if (userPhone) {
      await Promise.all([
        HospitalLinkOTP.deleteMany({ phone: userPhone }),
        OTP.deleteMany({ phone: userPhone }),
      ]);
    }

    // 6b. Record anonymized churn event for Super Admin retention analytics (zero PII)
    if (user.role === "patient" || user.role === "user") {
      try {
        const effectiveSub = getEffectiveSubscription(user);
        await PatientChurnEvent.create({
          plan: effectiveSub.isPremium ? "premium" : "basic",
          reason: "account_deleted",
          leftAt: new Date(),
        });
      } catch (churnErr) {
        console.warn("[deleteProfile] Churn event log warning:", churnErr.message);
      }
    }

    // 7. Delete the primary User document
    await User.findByIdAndDelete(patientObjectId);

    // 8. Invalidate server-side cache
    try {
      await invalidateUserDoseCache(userId);
      await delCache(userId);
    } catch (cacheErr) {
      console.warn(`[deleteProfile] Cache invalidation warning for user ${userId}:`, cacheErr.message);
    }

    res.status(200).json({
      success: true,
      message: "Account and all associated medical data deleted permanently"
    });
  } catch (err) {
    console.error("[deleteProfile] Error deleting account:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getPatientChurnEvents = async (req, res) => {
  try {
    const since = new Date();
    since.setMonth(since.getMonth() - 12);

    const events = await PatientChurnEvent.find({
      leftAt: { $gte: since },
    })
      .select("plan reason leftAt -_id")
      .sort({ leftAt: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};


