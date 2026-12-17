const crypto = require("crypto");
const bcrypt = require("bcrypt");

const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;
const PASSWORD_HISTORY_LIMIT = 5;
const BCRYPT_ROUNDS = 12;

// Common weak & administrative passwords to always reject (stored lowercased)
const COMMON_WEAK_PASSWORDS = new Set([
  "123456",
  "12345678",
  "123456789",
  "1234567890",
  "123456789012",
  "password",
  "password123",
  "password@123",
  "p@ssword1234",
  "qwerty",
  "qwerty123456",
  "qwerty@12345",
  "admin",
  "admin123",
  "admin@123",
  "admin@1234",
  "admin@12345",
  "admin@123456",
  "administrator",
  "welcome123",
  "welcome@123",
  "welcome@1234",
  "medikto@123",
  "medikto@1234",
  "medikto@2026",
  "hospital@123",
  "guardian@123",
  "changeme@123",
  "letmein@1234",
  "test@1234567",
  "pass@1234567",
  "iloveyou@123",
  "abc123456789",
]);

function hasSequentialOrRepeatedPattern(password) {
  // 4+ identical consecutive characters (e.g. "aaaa", "1111")
  if (/(.)\1{3,}/.test(password)) {
    return true;
  }

  const lower = password.toLowerCase();
  const sequences = [
    "0123456789",
    "9876543210",
    "abcdefghijklmnopqrstuvwxyz",
    "zyxwvutsrqponmlkjihgfedcba",
    "qwertyuiop",
    "asdfghjkl",
    "zxcvbnm",
  ];

  for (const seq of sequences) {
    for (let i = 0; i <= seq.length - 4; i++) {
      const slice = seq.slice(i, i + 4);
      if (lower.includes(slice)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Validates a new password on the server side against complexity, common password blocklist,
 * user-attribute containment, current password, and password history (last 5 hashes).
 *
 * Returns { valid: true } or { valid: false, code: "WEAK_PASSWORD"|"PASSWORD_REUSED", message, errors }.
 */
async function validatePassword(newPassword, { user = null, currentPasswordHash = null, passwordHistory = [] } = {}) {
  const errors = [];

  if (typeof newPassword !== "string" || !newPassword) {
    return {
      valid: false,
      code: "WEAK_PASSWORD",
      message: "New password is required.",
      errors: ["New password is required."],
    };
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
  }

  if (newPassword.length > MAX_PASSWORD_LENGTH) {
    errors.push(`Password must not exceed ${MAX_PASSWORD_LENGTH} characters.`);
  }

  if (!/[A-Z]/.test(newPassword)) {
    errors.push("Password must contain at least one uppercase letter (A-Z).");
  }

  if (!/[a-z]/.test(newPassword)) {
    errors.push("Password must contain at least one lowercase letter (a-z).");
  }

  if (!/[0-9]/.test(newPassword)) {
    errors.push("Password must contain at least one number (0-9).");
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'`~+/=]/.test(newPassword)) {
    errors.push("Password must contain at least one special character (e.g., !@#$%^&*).");
  }

  const normalized = newPassword.trim().toLowerCase();
  if (COMMON_WEAK_PASSWORDS.has(normalized)) {
    errors.push("This password is too common and easily guessable. Please choose a stronger password.");
  }

  if (hasSequentialOrRepeatedPattern(newPassword)) {
    errors.push("Password must not contain simple sequences (e.g., 1234, abcd, qwerty) or repeated characters (e.g., aaaa).");
  }

  // Reject brand name or user-identifying attributes inside the password
  if (normalized.includes("medikto")) {
    errors.push("Password must not contain the application name (Medikto).");
  }

  if (user) {
    if (user.email) {
      const localPart = String(user.email).split("@")[0].trim().toLowerCase();
      if (localPart.length >= 3 && normalized.includes(localPart)) {
        errors.push("Password must not contain your email address.");
      }
    }
    if (user.firstName) {
      const namePart = String(user.firstName).trim().toLowerCase();
      if (namePart.length >= 3 && normalized.includes(namePart)) {
        errors.push("Password must not contain your name.");
      }
    }
    if (user.phone) {
      const phoneDigits = String(user.phone).replace(/\D/g, "");
      if (phoneDigits.length >= 6 && normalized.includes(phoneDigits.slice(-6))) {
        errors.push("Password must not contain your phone number.");
      }
    }
  }

  if (errors.length > 0) {
    return {
      valid: false,
      code: "WEAK_PASSWORD",
      message: errors[0],
      errors,
    };
  }

  // Reject reuse of current password or any of the last PASSWORD_HISTORY_LIMIT passwords
  const hashesToCheck = [];
  if (currentPasswordHash) hashesToCheck.push(currentPasswordHash);
  if (Array.isArray(passwordHistory)) {
    for (const h of passwordHistory.slice(-PASSWORD_HISTORY_LIMIT)) {
      if (h) hashesToCheck.push(h);
    }
  }

  for (const oldHash of hashesToCheck) {
    const isReused = await bcrypt.compare(newPassword, oldHash);
    if (isReused) {
      return {
        valid: false,
        code: "PASSWORD_REUSED",
        message: `You cannot reuse your current password or any of your last ${PASSWORD_HISTORY_LIMIT} passwords.`,
        errors: [`You cannot reuse your current password or any of your last ${PASSWORD_HISTORY_LIMIT} passwords.`],
      };
    }
  }

  return { valid: true };
}

/**
 * Appends the old password hash to the user's passwordHistory array, keeping at most PASSWORD_HISTORY_LIMIT entries.
 */
function appendPasswordHistory(existingHistory, oldHash) {
  const list = Array.isArray(existingHistory) ? [...existingHistory] : [];
  if (oldHash) {
    list.push(oldHash);
  }
  return list.slice(-PASSWORD_HISTORY_LIMIT);
}

/**
 * Generates a cryptographically strong temporary password guaranteed to satisfy the 12+ char policy.
 */
function generateStrongTempPassword(length = 16) {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const special = "!@#$%&*?";
  const all = upper + lower + digits + special;

  const chars = [
    upper[crypto.randomInt(upper.length)],
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    digits[crypto.randomInt(digits.length)],
    special[crypto.randomInt(special.length)],
    special[crypto.randomInt(special.length)],
  ];

  while (chars.length < Math.max(length, MIN_PASSWORD_LENGTH)) {
    chars.push(all[crypto.randomInt(all.length)]);
  }

  // Fisher-Yates shuffle using crypto.randomInt
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

module.exports = {
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  PASSWORD_HISTORY_LIMIT,
  BCRYPT_ROUNDS,
  validatePassword,
  appendPasswordHistory,
  generateStrongTempPassword,
};
