const SuperAdmin = require("../models/SuperadminModel");
const User = require("../models/userModel");
const { signSessionToken } = require("../utils/loginSecurity");

exports.loginSuccess = async (req, res) => {
  try {
    // Rotate tokenVersion on every SuperAdmin login to invalidate previous JWTs
    let account = await SuperAdmin.findByIdAndUpdate(
      req.user._id,
      { $inc: { tokenVersion: 1 } },
      { new: true }
    );

    if (!account) {
      account = await User.findByIdAndUpdate(
        req.user._id,
        { $inc: { tokenVersion: 1 } },
        { new: true }
      );
    }

    const token = signSessionToken(account || req.user);

    let frontendOrigin = process.env.ADMIN_URL || "https://admin.medikto.com";

    if (req.query?.state) {
      try {
        const decoded = JSON.parse(Buffer.from(req.query.state, "base64").toString("utf-8"));
        if (decoded.origin) {
          const url = new URL(decoded.origin);
          if (
            url.hostname === "localhost" ||
            url.hostname === "127.0.0.1" ||
            url.hostname.endsWith(".medikto.com") ||
            url.hostname === "medikto.com"
          ) {
            frontendOrigin = url.origin;
          }
        }
      } catch (e) {
        console.warn("Failed to decode OAuth state in loginSuccess:", e.message);
      }
    }

    res.redirect(`${frontendOrigin}/superadmin/login?token=${token}`);
  } catch (err) {
    console.error("SuperAdmin loginSuccess error:", err.message);
    const defaultOrigin = process.env.ADMIN_URL || "https://admin.medikto.com";
    res.redirect(`${defaultOrigin}/superadmin/login?error=server_error`);
  }
};
