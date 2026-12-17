const { sendIssueReportEmail } = require("../utils/emailHelper");
const User = require("../models/userModel");

/**
 * Handle user reporting an issue from the mobile app
 * POST /api/support/report-issue
 */
exports.reportIssue = async (req, res) => {
  try {
    const { category, description, appVersion, platform } = req.body;

    if (!description || description.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a description of the issue."
      });
    }

    // Authenticated user details from req.user
    const userId = req.user?.id;
    let user = null;
    if (userId) {
      user = await User.findById(userId);
    }

    const emailResult = await sendIssueReportEmail({
      userId: userId || "Unauthenticated",
      userName: user ? `${user.firstName || ""}`.trim() || "Medikto User" : "Anonymous User",
      userEmail: user?.email || req.body.email || "Not Provided",
      userPhone: user?.phone || req.body.phone || "Not Provided",
      userRole: user?.role || "patient",
      category: category || "General Issue",
      description: description.trim(),
      appVersion: appVersion || "1.0.0",
      platform: platform || "Mobile App"
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: "Unable to submit your issue at this time. Please try again later.",
        error: emailResult.error
      });
    }

    return res.status(200).json({
      success: true,
      message: "Your issue has been submitted successfully."
    });

  } catch (err) {
    console.error("Report Issue Controller Error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error occurred while reporting issue.",
      error: err.message
    });
  }
};

const escapeHtml = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Handle public contact inquiries from website
 * POST /api/public/contact
 */
exports.publicContact = async (req, res) => {
  try {
    const { name, phone, email, description, message, website, hp_field } = req.body || {};

    // Honeypot bot check: silently accept without dispatching email
    if ((website && String(website).trim()) || (hp_field && String(hp_field).trim())) {
      return res.status(200).json({
        success: true,
        message: "Thank you! Your message has been sent successfully."
      });
    }

    const cleanName = String(name || "").trim();
    const cleanPhone = String(phone || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanDesc = String(description ?? message ?? "").trim();

    if (!cleanName || !cleanPhone || !cleanEmail) {
      return res.status(400).json({
        success: false,
        message: "Name, contact number, and email are required."
      });
    }

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 120 ||
      cleanPhone.length < 7 ||
      cleanPhone.length > 20 ||
      cleanDesc.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed allowed length limits."
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    const emailResult = await sendIssueReportEmail({
      userId: "Website Lead",
      userName: escapeHtml(cleanName),
      userEmail: escapeHtml(cleanEmail),
      userPhone: escapeHtml(cleanPhone),
      userRole: "Public Lead / Family Inquirer",
      category: "Public Website Contact Inquiry",
      description: cleanDesc ? escapeHtml(cleanDesc) : "No additional description provided.",
      appVersion: "1.0.0",
      platform: "Medikto Web Landing"
    });

    if (!emailResult.success) {
      return res.status(500).json({
        success: false,
        message: "Unable to send your inquiry at this moment. Please try again later.",
        error: emailResult.error
      });
    }

    return res.status(200).json({
      success: true,
      message: "Thank you! Your message has been sent successfully."
    });

  } catch (err) {
    console.error("Public Contact Controller Error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process your inquiry. Please try again.",
      error: err.message
    });
  }
};

