const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const SuperAdmin = require("../models/SuperadminModel");
const { authenticatedSlowDown, authenticatedLimiter } = require("./rateLimiter");

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader) {
      return res.status(401).json({
        message: "No token provided"
      });
    }

    const token = authHeader.replace("Bearer ", "").trim();

    // 1. Dev Bypass for Admin Panel Developers (only non-production)
    if (process.env.NODE_ENV !== "production" && token === "dummy-token") {
      req.user = { id: "123456", role: "admin" };
      return next();
    }

    // 2. Super Admin Dev Bypass (only non-production)
    if (process.env.NODE_ENV !== "production" && token === "superadmin-token") {
      const superAdmin = await User.findOne({ role: "superadmin" }) || await SuperAdmin.findOne();

      if (!superAdmin) {
        return res.status(404).json({
          message: "Super Admin not found"
        });
      }

      req.user = {
        id: superAdmin._id.toString(),
        role: "superadmin"
      };

      return next();
    }

    // 3. Dev Bypass for Mobile App Developers (only non-production)
    if (process.env.NODE_ENV !== "production" && token.startsWith("mock_")) {
      const firstUser = await User.findOne({ role: "patient" });
      if (firstUser) {
        req.user = { id: firstUser._id.toString(), role: "patient" };
      } else {
        const testUser = await User.create({
          phone: "9999999999",
          firstName: "John Doe",
          role: "patient",
          isVerified: true
        });
        req.user = { id: testUser._id.toString(), role: "patient" };
      }
      return next();
    }

    // 4. Standard JWT Validation
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Reject short-lived MFA challenge tokens on protected API routes
    if (decoded.purpose === "mfa_challenge") {
      return res.status(401).json({
        success: false,
        message: "MFA verification is required before accessing this resource."
      });
    }

    req.user = decoded;

    // Server-side session & token version invalidation check
    let account = await User.findById(decoded.id)
      .select("lastLogoutAt passwordChangedAt tokenVersion isVerified accountStatus role")
      .lean();
    if (!account && decoded.role === "superadmin") {
      account = await SuperAdmin.findById(decoded.id)
        .select("lastLogoutAt tokenVersion role")
        .lean();
    }

    if (!account) {
      return res.status(401).json({
        success: false,
        message: "Session is invalid or account no longer exists. Please log in again."
      });
    }

    if (
      (account.isVerified === false && (account.role === "admin" || account.role === "guardian")) ||
      account.accountStatus === "disabled"
    ) {
      return res.status(403).json({
        success: false,
        message: "Account is disabled. Please contact administrator."
      });
    }

    // Strict tokenVersion check: revokes previously issued tokens whenever a new token is
    // generated (admin/guardian/superadmin login), password is changed, or user logs out.
    const currentVersion = account.tokenVersion ?? 0;
    if (decoded.tokenVersion === undefined || decoded.tokenVersion !== currentVersion) {
      return res.status(401).json({
        success: false,
        message: "Session has been invalidated or superseded by a newer login. Please log in again."
      });
    }

    if (account.lastLogoutAt && decoded.iat) {
      const tokenIssuedMs = decoded.iat * 1000;
      const lastLogoutMs = new Date(account.lastLogoutAt).getTime();
      // Allow 1000ms clock skew buffer
      if (tokenIssuedMs < (lastLogoutMs - 1000)) {
        return res.status(401).json({
          success: false,
          message: "Session has expired or user has logged out. Please log in again."
        });
      }
    }

    if (account.passwordChangedAt && decoded.iat) {
      const tokenIssuedMs = decoded.iat * 1000;
      const passwordChangedMs = new Date(account.passwordChangedAt).getTime();
      if (tokenIssuedMs < (passwordChangedMs - 1000)) {
        return res.status(401).json({
          success: false,
          message: "Password was recently changed. Please log in again."
        });
      }
    }

    // Enforce post-authentication progressive throttling and per-user rate limiting
    authenticatedSlowDown(req, res, (slowErr) => {
      if (slowErr) return next(slowErr);
      authenticatedLimiter(req, res, next);
    });

  } catch (error) {
    res.status(401).json({
      message: "Invalid token"
    });
  }
};

// Finding 1: Strict Role-Based Access Control Middlewares
auth.requireSuperAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "superadmin") {
    return res.status(403).json({
      success: false,
      message: "Forbidden: Superadmin access required."
    });
  }
  next();
};

auth.requireAdminOrSuperAdmin = (req, res, next) => {
  if (!req.user || !["superadmin", "admin"].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Forbidden: Administrative access required."
    });
  }
  next();
};

auth.requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Forbidden: Hospital Admin access required."
    });
  }
  next();
};

auth.blockGuardianWrite = (req, res, next) => {
  if (req.user && req.user.role === "guardian") {
    return res.status(403).json({
      message: "Caretakers (guardians) have read-only access and are not allowed to modify data."
    });
  }
  next();
};

module.exports = auth;
