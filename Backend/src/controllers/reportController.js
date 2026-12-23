const { PLAN_LIMITS } = require("../utils/planLimits");
const { getEffectiveSubscription } = require("./subscriptionController");
const User = require("../models/userModel");
const Report = require("../models/reportModel");
const Medication = require("../models/medicationModel");
const Dose = require("../models/doseModel");
const Vitals = require("../models/vitalsModel");
const Prescription = require("../models/prescriptionModel");
const axios = require("axios");
const { generateFullHealthPdfStream } = require("../services/fullHealthPdfService");
const {
  uploadBufferToS3,
  generateReportKey,
  resolveFileUrl,
  deleteS3Object,
  streamS3Object,
} = require("../config/s3");
const {
  buildUserAccessFilter,
  shouldPopulateUser,
} = require("../utils/accessControl");

const isWebPortalRole = (req) => ["admin", "superadmin", "guardian"].includes(req.user?.role);

const resolveReportFileField = async (req, rObj) => {
  if (!rObj?.fileUrl) return rObj;
  rObj.hasFile = true;
  if (isWebPortalRole(req)) {
    rObj.fileUrl = `/api/reports/${rObj._id}/file`;
  } else {
    rObj.fileUrl = await resolveFileUrl(rObj.fileUrl);
  }
  return rObj;
};

const formatDate = (date) => {
  return new Date(date);
};

exports.uploadReport = async (req, res) => {
  try {
    const { title, description, condition, date, type } = req.body;

    if (!title || !date) {
      return res.status(400).json({
        message: "Title and date are required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "File is required",
      });
    }

    // Entitlement check: enforce report limit based on subscription plan
    const user = await User.findById(req.user.id);
    const { limits, plan } = getEffectiveSubscription(user);
    if (limits && limits.reports !== Infinity) {
      const reportCount = await Report.countDocuments({ user: req.user.id });
      if (reportCount >= limits.reports) {
        return res.status(403).json({
          message: `Basic plan limit reached (max ${limits.reports} reports). Please upgrade to Premium to store up to 250 reports.`,
          limitReached: true,
          currentCount: reportCount,
          maxLimit: limits.reports,
          plan
        });
      }
    }

    const normalizedCondition = condition?.toLowerCase();

    // Upload file directly to S3
    const s3Key = generateReportKey(req.user.id, req.file.originalname);
    await uploadBufferToS3(
      req.file.buffer,
      s3Key,
      req.file.mimetype || "application/pdf"
    );

    const report = await Report.create({
      user: req.user.id,
      title,
      description,
      condition: normalizedCondition,
      date: new Date(date),
      type: type || "medical",
      fileUrl: s3Key,
    });

    const reportObj = report.toObject();
    await resolveReportFileField(req, reportObj);

    res.status(201).json(reportObj);

  } catch (err) {
    console.error("uploadReport error:", err);
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.getReports = async (req, res) => {
  try {
    const filter = await buildUserAccessFilter(req, req.query.patientId);
    const query = Report.find(filter).sort({
      date: -1,
    });

    if (shouldPopulateUser(req)) {
      query.populate("user", "firstName lastName phone email profilePic subscription hospitals role");
    }

    const reports = await query;

    const resolvedReports = await Promise.all(
      reports.map(async (r) => {
        const rObj = r.toObject ? r.toObject() : r;
        await resolveReportFileField(req, rObj);
        if (rObj.user && rObj.user.profilePic) {
          rObj.user.profilePic = await resolveFileUrl(rObj.user.profilePic);
        }
        return rObj;
      })
    );

    res.json(resolvedReports);

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.getReportById = async (req, res) => {
  try {
    const filter = await buildUserAccessFilter(req, req.query.patientId);
    const query = Report.findOne({ _id: req.params.id, ...filter });

    if (shouldPopulateUser(req)) {
      query.populate("user", "firstName lastName phone email profilePic subscription hospitals role");
    }

    const report = await query;

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    const reportObj = report.toObject();
    await resolveReportFileField(req, reportObj);
    if (reportObj.user && reportObj.user.profilePic) {
      reportObj.user.profilePic = await resolveFileUrl(reportObj.user.profilePic);
    }

    res.json(reportObj);

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const { title, description, condition, date, type } = req.body;

    const filter = await buildUserAccessFilter(req, req.query.patientId);
    const report = await Report.findOne({ _id: req.params.id, ...filter });

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    if (title) report.title = title;
    if (description !== undefined) report.description = description;
    if (condition) report.condition = condition.toLowerCase();
    if (date) report.date = formatDate(date);
    if (type) report.type = type;

    // Optional: update file
    if (req.file) {
      const oldKey = report.fileUrl;
      const s3Key = generateReportKey(report.user.toString(), req.file.originalname);
      await uploadBufferToS3(
        req.file.buffer,
        s3Key,
        req.file.mimetype || "application/pdf"
      );
      report.fileUrl = s3Key;

      if (oldKey && oldKey !== s3Key) {
        try {
          await deleteS3Object(oldKey);
        } catch (e) {
          console.warn("Could not delete old report S3 file:", e);
        }
      }
    }

    await report.save();

    const reportObj = report.toObject();
    await resolveReportFileField(req, reportObj);

    res.json(reportObj);

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const filter = await buildUserAccessFilter(req, req.query.patientId);
    const report = await Report.findOne({ _id: req.params.id, ...filter });

    if (!report) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (report.fileUrl) {
      await deleteS3Object(report.fileUrl);
    }

    await report.deleteOne();

    res.json({
      message: "Report deleted successfully",
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

exports.getReportsByType = async (req, res) => {
  try {
    const filter = await buildUserAccessFilter(req, req.query.patientId);
    const query = Report.find({
      type: req.params.type,
      ...filter,
    }).sort({
      date: -1,
    });

    if (shouldPopulateUser(req)) {
      query.populate("user", "firstName lastName phone email profilePic subscription hospitals role");
    }

    const reports = await query;

    const resolvedReports = await Promise.all(
      reports.map(async (r) => {
        const rObj = r.toObject ? r.toObject() : r;
        await resolveReportFileField(req, rObj);
        if (rObj.user && rObj.user.profilePic) {
          rObj.user.profilePic = await resolveFileUrl(rObj.user.profilePic);
        }
        return rObj;
      })
    );

    res.json(resolvedReports);

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

// ================= AUTHENTICATED REPORT FILE STREAMING =================
exports.downloadReportFile = async (req, res) => {
  try {
    const { id } = req.params;
    const accessFilter = await buildUserAccessFilter(req, req.query.patientId);
    const report = await Report.findOne({ _id: id, ...accessFilter });

    if (!report) {
      return res.status(404).json({ message: "Report not found or access denied" });
    }

    if (!report.fileUrl) {
      return res.status(404).json({ message: "No document attached to this report" });
    }

    // If legacy HTTP/HTTPS URL, redirect; if private S3 key, stream with auth verification
    if (report.fileUrl.startsWith("http://") || report.fileUrl.startsWith("https://")) {
      return res.redirect(report.fileUrl);
    }

    return await streamS3Object(report.fileUrl, res);
  } catch (err) {
    console.error("Report download error:", err.message);
    return res.status(500).json({ error: err.message });
  }
};

// ================= FULL ALL-IN-ONE HEALTH SUMMARY PDF EXPORT =================
exports.exportFullHealthSummaryPdf = async (req, res) => {
  try {
    const parseBool = (val, defaultVal) => {
      if (val === undefined || val === null || val === "") return defaultVal;
      return String(val).toLowerCase() === "true" || val === "1";
    };

    const includeMedications = parseBool(req.query.includeMedications, true);
    const includeVerification = parseBool(req.query.includeVerification, true);
    const includeVitals = parseBool(req.query.includeVitals, true);
    const includeReports = parseBool(req.query.includeReports, true);
    const includeSelfieThumbnails = parseBool(req.query.includeSelfieThumbnails, false);

    if (!includeMedications && !includeVerification && !includeVitals && !includeReports) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one section to include in the PDF.",
      });
    }

    const accessFilter = await buildUserAccessFilter(req, req.query.patientId);

    // Optional date range filter (YYYY-MM-DD)
    let fromDate = null;
    let toDate = null;
    let fromStr = null;
    let toStr = null;

    if (req.query.from) {
      const parsed = new Date(String(req.query.from));
      if (!Number.isNaN(parsed.getTime())) {
        fromDate = new Date(parsed);
        fromDate.setHours(0, 0, 0, 0);
        fromStr = String(req.query.from).slice(0, 10);
      }
    }
    if (req.query.to) {
      const parsed = new Date(String(req.query.to));
      if (!Number.isNaN(parsed.getTime())) {
        toDate = new Date(parsed);
        toDate.setHours(23, 59, 59, 999);
        toStr = String(req.query.to).slice(0, 10);
      }
    }

    const dateRangeLabel =
      fromStr && toStr
        ? `${fromStr} to ${toStr}`
        : fromStr
          ? `From ${fromStr}`
          : toStr
            ? `Up to ${toStr}`
            : "All Time";

    // Resolve target patient profile
    const targetUserId =
      typeof accessFilter.user === "string" || accessFilter.user?._bsontype
        ? accessFilter.user
        : req.user.id;

    const doseQuery = { ...accessFilter, isDeleted: { $ne: true } };
    if (fromStr || toStr) {
      doseQuery.date = {};
      if (fromStr) doseQuery.date.$gte = fromStr;
      if (toStr) doseQuery.date.$lte = toStr;
    }

    const vitalsQuery = { ...accessFilter };
    if (fromDate || toDate) {
      vitalsQuery.recordedAt = {};
      if (fromDate) vitalsQuery.recordedAt.$gte = fromDate;
      if (toDate) vitalsQuery.recordedAt.$lte = toDate;
    }

    const reportsQuery = { ...accessFilter };
    if (fromDate || toDate) {
      reportsQuery.date = {};
      if (fromDate) reportsQuery.date.$gte = fromDate;
      if (toDate) reportsQuery.date.$lte = toDate;
    }

    const prescriptionsQuery = { ...accessFilter };
    if (fromDate || toDate) {
      prescriptionsQuery.createdAt = {};
      if (fromDate) prescriptionsQuery.createdAt.$gte = fromDate;
      if (toDate) prescriptionsQuery.createdAt.$lte = toDate;
    }

    const [patient, medications, doses, vitals, reports, prescriptions] = await Promise.all([
      User.findById(targetUserId)
        .select("firstName phone email age gender bloodGroup")
        .lean(),
      includeMedications
        ? Medication.find({ ...accessFilter }).sort({ createdAt: -1 }).lean()
        : Promise.resolve([]),
      includeVerification
        ? Dose.find(doseQuery).sort({ date: -1, time: -1 }).limit(150).lean()
        : Promise.resolve([]),
      includeVitals
        ? Vitals.find(vitalsQuery).sort({ recordedAt: -1 }).limit(120).lean()
        : Promise.resolve([]),
      includeReports
        ? Report.find(reportsQuery).sort({ date: -1 }).limit(100).lean()
        : Promise.resolve([]),
      includeReports
        ? Prescription.find(prescriptionsQuery).sort({ createdAt: -1 }).limit(100).lean()
        : Promise.resolve([]),
    ]);

    // Optionally download up to 12 most recent selfie thumbnails (non-fatal on error)
    const selfieThumbnails = [];
    if (includeVerification && includeSelfieThumbnails && doses.length > 0) {
      const selfieDoses = doses
        .filter((d) => d.proofImage && !d.isDeleted)
        .slice(0, 12);

      const fetched = await Promise.all(
        selfieDoses.map(async (d) => {
          try {
            const url = await resolveFileUrl(d.proofImage);
            if (!url) return null;
            const imgRes = await axios.get(url, {
              responseType: "arraybuffer",
              timeout: 5000,
              maxContentLength: 5 * 1024 * 1024,
            });
            return {
              buffer: Buffer.from(imgRes.data),
              medicineName: d.name || "Medication",
              timestamp: d.verifiedAt || d.takenAt
                ? new Date(d.verifiedAt || d.takenAt).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : d.date || "-",
            };
          } catch {
            return null;
          }
        })
      );

      for (const item of fetched) {
        if (item) selfieThumbnails.push(item);
      }
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const filename = `Medikto_Full_Health_Summary_${todayStr}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Cache-Control", "no-store");

    return generateFullHealthPdfStream(
      {
        patient: patient || {},
        medications,
        doses,
        vitals,
        reports,
        prescriptions,
        selfieThumbnails,
        filters: {
          dateRangeLabel,
          includeMedications,
          includeVerification,
          includeVitals,
          includeReports,
          includeSelfieThumbnails,
        },
      },
      res
    );
  } catch (err) {
    console.error("Full Health Summary PDF Error:", err.message);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate health summary PDF.",
        error: err.message,
      });
    }
  }
};
