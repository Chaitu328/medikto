/**
 * Idempotent script to sync Hospital Admin & Guardian credentials
 * between the active MongoDB / DocumentDB database and the VAPT Postman collection.
 *
 * Usage:
 *   cd Backend && node scripts/syncVaptAdminCredentials.js
 */
require("dotenv").config();
const bcrypt = require("bcrypt");
const connectDB = require("../src/config/db");
const User = require("../src/models/userModel");
const Hospital = require("../src/models/hospitalModel");

const ADMIN_EMAIL = process.env.VAPT_ADMIN_EMAIL || "admin@medikto.com";
const ADMIN_PASSWORD = process.env.VAPT_ADMIN_PASSWORD || "Admin@123";
const GUARDIAN_EMAIL = process.env.VAPT_GUARDIAN_EMAIL || "testcare@gmail.com";
const GUARDIAN_PASSWORD = process.env.VAPT_GUARDIAN_PASSWORD || "GuardianPassword@123";

async function syncCredentials() {
  await connectDB();

  // 1. Ensure a Hospital document exists
  let hospital = await Hospital.findOne({});
  if (!hospital) {
    hospital = await Hospital.create({
      name: "Medikto Partner Hospital",
      address: "Hyderabad, India",
      status: "active",
    });
    console.log(`Created default hospital: ${hospital.name} (${hospital._id})`);
  }

  // 2. Sync ALL Hospital Admin records for admin@medikto.com & hospital.admin@medikto.com
  const adminPasswordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const adminEmails = Array.from(
    new Set([ADMIN_EMAIL.toLowerCase().trim(), "hospital.admin@medikto.com"])
  );

  for (const targetEmail of adminEmails) {
    const existingAdmins = await User.find({ email: targetEmail });
    if (existingAdmins.length === 0) {
      const created = await User.create({
        firstName: "Hospital Admin",
        email: targetEmail,
        phone: targetEmail === "admin@medikto.com" ? "+919876543210" : "+919876543211",
        password: adminPasswordHash,
        role: "admin",
        isVerified: true,
        accountStatus: "active",
        mustChangePassword: false,
        isFirstLogin: false,
        hospital: hospital._id,
        hospitals: [hospital._id],
        failedLoginAttempts: 0,
        lockUntil: null,
        lastFailedLoginAt: null,
        tokenVersion: 0,
      });
      console.log(`Created Hospital Admin: ${created.email}`);
    } else {
      const res = await User.updateMany(
        { email: targetEmail },
        {
          $set: {
            password: adminPasswordHash,
            role: "admin",
            isVerified: true,
            accountStatus: "active",
            mustChangePassword: false,
            failedLoginAttempts: 0,
            lockUntil: null,
            lastFailedLoginAt: null,
            passwordHistory: [],
            mfaEnabled: false,
            mfaSecretEnc: null,
            mfaTempSecretEnc: null,
            mfaRecoveryCodes: [],
            mfaFailedAttempts: 0,
          },
        }
      );
      console.log(`Updated ${res.modifiedCount || existingAdmins.length} Hospital Admin record(s) for ${targetEmail}`);
    }
  }

  const primaryAdmin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase().trim() });
  if (primaryAdmin && !hospital.adminId) {
    hospital.adminId = primaryAdmin._id;
    await hospital.save();
  }

  // 3. Upsert Guardian (testcare@gmail.com / GuardianPassword@123) matching VAPT collection
  const guardianPasswordHash = await bcrypt.hash(GUARDIAN_PASSWORD, 10);
  let guardianUser = await User.findOne({ email: GUARDIAN_EMAIL.toLowerCase().trim() });

  if (!guardianUser) {
    guardianUser = await User.create({
      firstName: "Testcare",
      email: GUARDIAN_EMAIL.toLowerCase().trim(),
      phone: "8888888080",
      password: guardianPasswordHash,
      role: "guardian",
      isVerified: true,
      accountStatus: "active",
      mustChangePassword: false,
      isFirstLogin: false,
      hospital: hospital._id,
      failedLoginAttempts: 0,
      lockUntil: null,
      tokenVersion: 0,
    });
    console.log(`Created Guardian account: ${guardianUser.email}`);
  } else {
    guardianUser.password = guardianPasswordHash;
    guardianUser.role = "guardian";
    guardianUser.isVerified = true;
    guardianUser.accountStatus = "active";
    guardianUser.failedLoginAttempts = 0;
    guardianUser.lockUntil = null;
    guardianUser.lastFailedLoginAt = null;
    guardianUser.mustChangePassword = false;
    guardianUser.passwordHistory = [];
    guardianUser.mfaEnabled = false;
    guardianUser.mfaSecretEnc = null;
    guardianUser.mfaTempSecretEnc = null;
    guardianUser.mfaRecoveryCodes = [];
    guardianUser.mfaFailedAttempts = 0;
    await guardianUser.save();
    console.log(`Updated Guardian password & unlocked account: ${guardianUser.email}`);
  }

  console.log("All VAPT & Hospital Admin credentials synced successfully.");
  process.exit(0);
}

syncCredentials().catch((err) => {
  console.error("Failed to sync credentials:", err.message);
  process.exit(1);
});
