const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { slowDown } = require("express-slow-down");
const { sendIssueReportEmail } = require("../utils/emailHelper");

const getSafeIp = (req) => {
  const ip = req.ip || req.socket?.remoteAddress || "unknown";
  return typeof ipKeyGenerator === "function" ? ipKeyGenerator(ip) : ip;
};

const getUserOrIpKey = (req) => {
  if (req.user && req.user.id) {
    return `user:${req.user.id}`;
  }
  return `ip:${getSafeIp(req)}`;
};

const maskIp = (ip) => {
  const s = String(ip || "unknown");
  if (s.includes(".")) {
    const parts = s.split(".");
    return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.x` : s;
  }
  if (s.includes(":")) {
    const parts = s.split(":");
    return parts.slice(0, 3).join(":") + "::x";
  }
  return s;
};

// Lightweight in-memory abuse anomaly tracker (free, zero external services)
const abuseTracker = {
  rateLimitHits: [],
  registrations: [],
  lastAlertAt: 0,
};

function recordAbuseEvent(type, meta = {}) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000; // 10-minute sliding window
  const safeIp = maskIp(meta.ip);

  if (type === "rate_limit") {
    abuseTracker.rateLimitHits = abuseTracker.rateLimitHits.filter((t) => now - t < windowMs);
    abuseTracker.rateLimitHits.push(now);
    if (process.env.NODE_ENV !== "test") {
      console.warn(`[SECURITY][429] path=${meta.path || "unknown"} ip=${safeIp}`);
    }
  } else if (type === "registration") {
    abuseTracker.registrations = abuseTracker.registrations.filter((t) => now - t < windowMs);
    abuseTracker.registrations.push(now);
    if (process.env.NODE_ENV !== "test") {
      console.info(`[AUDIT][REGISTER] path=${meta.path || "/api/auth/register"} ip=${safeIp}`);
    }
  }

  // Send at most one email digest alert per 30 minutes on abnormal spikes (skip in test mode)
  if (process.env.NODE_ENV === "test") return;
  const hitThreshold = Number(process.env.ABUSE_ALERT_429_THRESHOLD) || 15;
  const regThreshold = Number(process.env.ABUSE_ALERT_REG_THRESHOLD) || 15;
  const cooldownMs = 30 * 60 * 1000;

  if (
    now - abuseTracker.lastAlertAt > cooldownMs &&
    (abuseTracker.rateLimitHits.length >= hitThreshold ||
      abuseTracker.registrations.length >= regThreshold)
  ) {
    abuseTracker.lastAlertAt = now;
    sendIssueReportEmail({
      userId: "Security Monitor",
      userName: "Medikto Automated Abuse Monitor",
      userEmail: "security@medikto.com",
      userPhone: "N/A",
      userRole: "System",
      category: "Security Alert: Abnormal Traffic / Rate-Limit Spike",
      description: `Detected abnormal activity in the last 10 minutes:\n- Rate-limit blocks (429): ${abuseTracker.rateLimitHits.length}\n- Patient registrations: ${abuseTracker.registrations.length}\n- Latest path: ${meta.path || "N/A"}\n- Latest IP: ${safeIp}`,
      appVersion: "1.0.0",
      platform: "Backend API",
    }).catch((err) => {
      console.error("[SECURITY ALERT] Failed to send abuse digest email:", err.message);
    });
  }
}

const rateLimitHandler = (message) => (req, res, _next, options) => {
  const retryAfterSeconds = Math.ceil((options.windowMs || 60000) / 1000);
  recordAbuseEvent("rate_limit", {
    path: req.originalUrl || req.path,
    ip: getSafeIp(req),
  });
  res.set("Retry-After", String(retryAfterSeconds));
  res.status(options.statusCode || 429).json({
    success: false,
    code: "RATE_LIMIT_EXCEEDED",
    retryAfterSeconds,
    message,
  });
};

// 1. Global IP-based API limiter (baseline DoS protection across all /api routes)
const globalApiLimiter = rateLimit({
  windowMs: Number(process.env.GLOBAL_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  limit: Number(process.env.GLOBAL_RATE_LIMIT_MAX) || 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler("Too many requests from this IP. Please slow down and try again later."),
});

// 2. Strict Authentication / Login / OTP limiter (anti-brute-force & anti-abuse)
const authLimiter = rateLimit({
  windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  limit: Number(process.env.AUTH_RATE_LIMIT_MAX) || 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler("Too many authentication attempts. Please wait before trying again."),
});

// 2b. Dedicated Patient Registration Limiter (5 attempts / hour per IP + progressive slowdown)
const registerSlowDown = slowDown({
  windowMs: Number(process.env.REGISTER_RATE_LIMIT_WINDOW_MS) || 60 * 60 * 1000, // 1 hour
  delayAfter: 2,
  delayMs: (used) => {
    if (process.env.NODE_ENV === "test") return 0;
    return Math.min(3000, Math.max(0, (used - 2) * 750));
  },
});

const registerLimiter = rateLimit({
  windowMs: Number(process.env.REGISTER_RATE_LIMIT_WINDOW_MS) || 60 * 60 * 1000, // 1 hour
  limit: Number(process.env.REGISTER_RATE_LIMIT_MAX) || 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler("Too many registration attempts from this IP. Please try again in an hour."),
});

const registerIdentifierLimiter = rateLimit({
  windowMs: Number(process.env.REGISTER_RATE_LIMIT_WINDOW_MS) || 60 * 60 * 1000, // 1 hour
  limit: Number(process.env.REGISTER_IDENTIFIER_LIMIT_MAX) || 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => {
    const rawPhone = req.body?.mobile_number || req.body?.phone;
    const rawEmail = req.body?.email;
    if (rawPhone) return `reg-phone:${String(rawPhone).replace(/\D/g, "")}`;
    if (rawEmail) return `reg-email:${String(rawEmail).trim().toLowerCase()}`;
    return `reg-ip:${getSafeIp(req)}`;
  },
  validate: { keyGeneratorIpFallback: false },
  handler: rateLimitHandler("Too many registration attempts for this phone number or email. Please try again later."),
});

// 2c. Dedicated Public Contact Form Limiters (3 / 10 min + 10 / 24h per IP)
const contactLimiter = rateLimit({
  windowMs: Number(process.env.CONTACT_RATE_LIMIT_WINDOW_MS) || 10 * 60 * 1000, // 10 min
  limit: Number(process.env.CONTACT_RATE_LIMIT_MAX) || 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler("Too many contact inquiries sent. Please wait 10 minutes before trying again."),
});

const contactDailyLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  limit: Number(process.env.CONTACT_DAILY_LIMIT_MAX) || 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: rateLimitHandler("Daily inquiry limit reached for this IP. Please try again tomorrow."),
});

// 3. Post-Authentication Progressive Throttling (slows down bursty authenticated clients)
const authenticatedSlowDown = slowDown({
  windowMs: Number(process.env.AUTH_USER_WINDOW_MS) || 60 * 1000, // 1 min
  delayAfter: Number(process.env.AUTH_USER_DELAY_AFTER) || 60,
  delayMs: (used, req) => {
    if (process.env.NODE_ENV === "test") return 0;
    const excess = used - (req.slowDown?.limit || 60);
    return Math.min(2000, Math.max(0, excess * 100));
  },
  keyGenerator: getUserOrIpKey,
  validate: { keyGeneratorIpFallback: false },
});

// 4. Post-Authentication Hard Rate Limiter (prevents authenticated application flooding)
const authenticatedLimiter = rateLimit({
  windowMs: Number(process.env.AUTH_USER_WINDOW_MS) || 60 * 1000, // 1 min
  limit: Number(process.env.AUTH_USER_RATE_LIMIT_MAX) || 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: getUserOrIpKey,
  validate: { keyGeneratorIpFallback: false },
  handler: rateLimitHandler("Too many requests on this account. Please slow down and try again shortly."),
});

// 5. Sensitive / Heavy Action Limiter (password changes, uploads, PDF exports, admin writes)
const sensitiveActionLimiter = rateLimit({
  windowMs: Number(process.env.SENSITIVE_RATE_LIMIT_WINDOW_MS) || 60 * 1000, // 1 min
  limit: Number(process.env.SENSITIVE_RATE_LIMIT_MAX) || 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: getUserOrIpKey,
  validate: { keyGeneratorIpFallback: false },
  handler: rateLimitHandler("Too many sensitive requests in a short period. Please try again in a minute."),
});

module.exports = {
  globalApiLimiter,
  authLimiter,
  registerSlowDown,
  registerLimiter,
  registerIdentifierLimiter,
  contactLimiter,
  contactDailyLimiter,
  authenticatedSlowDown,
  authenticatedLimiter,
  sensitiveActionLimiter,
  recordAbuseEvent,
};
