const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: String,

  phone: { type: String, unique: true, sparse: true },

  email: { type: String, sparse: true },

  firebaseUid: { type: String, sparse: true, unique: true },

  authProvider: {
    type: String,
    enum: ["phone", "google", "password"],
    default: "phone"
  },

  // Consent Tracking & Legal Versions
  termsAccepted: { type: Boolean, default: false },
  privacyPolicyAccepted: { type: Boolean, default: false },
  consentTimestamp: { type: Date },
  termsVersion: { type: String, default: "1.0" },
  privacyPolicyVersion: { type: String, default: "1.0" },

  age: Number,

  gender: {
    type: String,
    enum: ["male", "female", "other"]
  },

  bloodGroup: {
    type: String,
    enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", null, ""],
    default: null
  },

  height: Number, // cm
  weight: Number, // kg

  profilePic: String,

  password: String,

  isVerified: { type: Boolean, default: false },

  lastLogoutAt: { type: Date, default: null },

  // Security: JWT session versioning & password rotation
  tokenVersion: { type: Number, default: 0 },
  passwordChangedAt: { type: Date, default: null },
  passwordHistory: { type: [String], default: [] },

  // Security: Account lockout & brute-force protection
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
  lastFailedLoginAt: { type: Date, default: null },

  // Security: Free TOTP Multi-Factor Authentication (Authenticator App)
  mfaEnabled: { type: Boolean, default: false },
  mfaSecretEnc: { type: String, default: null },
  mfaTempSecretEnc: { type: String, default: null },
  mfaRecoveryCodes: { type: [String], default: [] },
  mfaFailedAttempts: { type: Number, default: 0 },

   role: {
    type: String,
    enum: [
        "superadmin",
        "admin",
        "guardian",
        "patient",
        "user"
    ],
    default: "patient"
},

  // 🔥 SUBSCRIPTION
  subscription: {
    type: String,
    enum: ["free", "basic", "premium"],
    default: "free"
  },
  subscriptionDetails: {
    plan: {
      type: String,
      enum: ["free", "basic", "premium"],
      default: "free"
    },
    status: {
      type: String,
      enum: ["active", "trial", "expired", "cancelled"],
      default: "active"
    },
    trialStart: { type: Date },
    trialEnd: { type: Date },
    trialUsed: { type: Boolean, default: false },
    subscriptionStart: { type: Date },
    subscriptionEnd: { type: Date },
    grantedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    grantedAt: { type: Date },
    grantType: { type: String, default: null },
    durationDays: { type: Number },
    revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    revokedAt: { type: Date },
    totalAmountPaid: { type: Number, default: 0 },
    lastPaymentAmount: { type: Number, default: 0 },
    lastPaymentAt: { type: Date },
    paymentHistory: [
      {
        orderId: String,
        paymentId: String,
        amount: Number,
        currency: { type: String, default: "INR" },
        paidAt: { type: Date, default: Date.now }
      }
    ]
  },
  familyMembers: [
    {
      name: String,
      relation: String,
      age: Number
    }
  ],

  // Hospital Admin link
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital" },

  // Patient links to multiple hospitals
  hospitals: [{ type: mongoose.Schema.Types.ObjectId, ref: "Hospital" }],

  fcmToken: { type: String },

  timezone: { type: String, default: "UTC" },

  // List of patients monitored by this caretaker
  guardianFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

   isFirstLogin: {
    type: Boolean,
    default: true
},

mustChangePassword: {
    type: Boolean,
    default: true
},

accountStatus: {
    type: String,
    enum: ["pending","active","disabled"],
    default: "pending"
}

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);