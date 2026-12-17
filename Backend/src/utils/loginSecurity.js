const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const MAX_FAILED_ATTEMPTS = Number(process.env.MAX_FAILED_LOGIN_ATTEMPTS) || 5;
const LOCKOUT_DURATION_MS = (Number(process.env.ACCOUNT_LOCKOUT_MINUTES) || 15) * 60 * 1000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Checks if an account is currently locked out.
 * If locked, writes a 423 Locked response with Retry-After header and returns true.
 */
function checkAccountLockout(account, res) {
  if (!account || !account.lockUntil) return false;

  const now = Date.now();
  const lockUntilMs = new Date(account.lockUntil).getTime();

  if (lockUntilMs > now) {
    const remainingSeconds = Math.ceil((lockUntilMs - now) / 1000);
    const remainingMinutes = Math.ceil(remainingSeconds / 60);
    res.set("Retry-After", String(remainingSeconds));
    res.status(423).json({
      success: false,
      code: "ACCOUNT_LOCKED",
      retryAfterSeconds: remainingSeconds,
      message: `Account is temporarily locked due to multiple failed login attempts. Please try again in ${remainingMinutes} minute${remainingMinutes === 1 ? "" : "s"}.`,
    });
    return true;
  }

  return false;
}

/**
 * Records a failed password attempt, applies progressive delay,
 * and locks the account once MAX_FAILED_ATTEMPTS is reached.
 * Returns { locked: boolean, attempts: number, remainingAttempts: number, lockDurationMinutes: number }.
 */
async function recordFailedLoginAttempt(account) {
  const now = Date.now();

  // If a previous lock already expired, restart counter cleanly
  let attempts = account.failedLoginAttempts || 0;
  if (account.lockUntil && new Date(account.lockUntil).getTime() <= now) {
    attempts = 0;
    account.lockUntil = null;
  }

  attempts += 1;
  account.failedLoginAttempts = attempts;
  account.lastFailedLoginAt = new Date(now);

  let locked = false;
  if (attempts >= MAX_FAILED_ATTEMPTS) {
    account.lockUntil = new Date(now + LOCKOUT_DURATION_MS);
    locked = true;
  }

  await account.save();

  // Progressive delay (skip artificial sleep in automated tests)
  if (!locked && process.env.NODE_ENV !== "test") {
    const delayMs = attempts <= 1 ? 0 : Math.min(4000, Math.pow(2, attempts - 2) * 1000);
    if (delayMs > 0) {
      await sleep(delayMs);
    }
  }

  return {
    locked,
    attempts,
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - attempts),
    lockDurationMinutes: Math.ceil(LOCKOUT_DURATION_MS / 60000),
    lockDurationSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
  };
}

/**
 * Resets lockout counters on successful login.
 */
function clearFailedLoginAttempts(account) {
  account.failedLoginAttempts = 0;
  account.lockUntil = null;
  account.lastFailedLoginAt = null;
}

/**
 * Signs a JWT with embedded tokenVersion and unique session jti.
 */
function signSessionToken(account, options = {}) {
  const role = account.role || "patient";
  const defaultExpiry =
    role === "admin" || role === "superadmin" || role === "guardian"
      ? process.env.ADMIN_JWT_EXPIRES_IN || "24h"
      : process.env.JWT_EXPIRES_IN || "7d";

  return jwt.sign(
    {
      id: account._id.toString(),
      role,
      tokenVersion: account.tokenVersion ?? 0,
      jti: crypto.randomUUID(),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: options.expiresIn || defaultExpiry,
    }
  );
}

module.exports = {
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_DURATION_MS,
  checkAccountLockout,
  recordFailedLoginAttempt,
  clearFailedLoginAttempts,
  signSessionToken,
};
