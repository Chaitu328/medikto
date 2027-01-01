const mongoose = require("mongoose");

// Privacy-safe, anonymized patient churn event log (stores zero PII).
// Recorded when a patient permanently deletes their account so Super Admin
// can track patient retention & churn trends on the Dashboard bar chart.
const patientChurnSchema = new mongoose.Schema(
  {
    plan: {
      type: String,
      enum: ["basic", "premium"],
      default: "basic",
    },
    reason: {
      type: String,
      enum: ["account_deleted", "disabled"],
      default: "account_deleted",
    },
    leftAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: false }
);

module.exports = mongoose.model("PatientChurnEvent", patientChurnSchema);
