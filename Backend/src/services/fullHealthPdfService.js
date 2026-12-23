const PDFDocument = require("pdfkit");

const COLORS = {
  primary: "#0057B8",
  teal: "#0F766E",
  ink: "#0F172A",
  secondary: "#475569",
  muted: "#64748B",
  border: "#E2E8F0",
  rowAlt: "#F8FAFC",
  softBlue: "#EFF6FF",
  softGreen: "#ECFDF5",
  greenText: "#065F46",
  redText: "#B91C1C",
  amberText: "#B45309",
};

const formatDateIST = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTimeIST = (val) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getVitalLabel = (type) => {
  switch (type) {
    case "bloodPressure":
      return "Blood Pressure";
    case "heartRate":
      return "Heart Rate";
    case "temperature":
      return "Temperature";
    case "sugar":
      return "Blood Sugar";
    default:
      return type || "Vital";
  }
};

const getVitalReading = (v) => {
  switch (v.type) {
    case "bloodPressure":
      if (v.bloodPressure?.systolic != null && v.bloodPressure?.diastolic != null) {
        return `${v.bloodPressure.systolic}/${v.bloodPressure.diastolic} mmHg`;
      }
      return "-";
    case "heartRate":
      return v.heartRate != null ? `${v.heartRate} BPM` : "-";
    case "temperature":
      return v.temperature != null ? `${v.temperature} °F` : "-";
    case "sugar":
      return v.sugarLevel != null ? `${v.sugarLevel} mg/dL` : "-";
    default:
      return "-";
  }
};

const getVitalStatus = (v) => {
  switch (v.type) {
    case "bloodPressure":
      return v.bloodPressure?.status || "Normal";
    case "heartRate":
      return v.heartRateStatus || "Normal";
    case "temperature":
      return v.temperatureStatus || "Normal";
    case "sugar":
      return v.sugarStatus || "Normal";
    default:
      return "-";
  }
};

/**
 * Streams a comprehensive, filtered A4 Health Summary PDF (Medications, Dose Verification,
 * optional Selfie Thumbnails, Vitals, Reports & Prescriptions) directly to the writable stream.
 */
const generateFullHealthPdfStream = (
  {
    patient = {},
    medications = [],
    doses = [],
    vitals = [],
    reports = [],
    prescriptions = [],
    filters = {},
    selfieThumbnails = [],
  },
  stream
) => {
  const doc = new PDFDocument({
    size: "A4",
    margin: 40,
    bufferPages: true,
  });

  doc.pipe(stream);

  const pageWidth = 515; // 595 - 40*2
  const left = 40;
  let y = 40;

  const ensureSpace = (neededHeight) => {
    if (y + neededHeight > 770) {
      doc.addPage();
      y = 45;
    }
  };

  const drawSectionHeader = (title, subtitle) => {
    ensureSpace(44);
    y += 10;
    doc.rect(left, y, 4, 20).fill(COLORS.primary);
    doc
      .fillColor(COLORS.ink)
      .font("Helvetica-Bold")
      .fontSize(13)
      .text(title, left + 12, y + 2, { width: pageWidth - 12 });
    if (subtitle) {
      doc
        .fillColor(COLORS.muted)
        .font("Helvetica")
        .fontSize(8.5)
        .text(subtitle, left + 12, y + 18, { width: pageWidth - 12 });
      y += 34;
    } else {
      y += 26;
    }
  };

  const drawTableHeader = (cols) => {
    ensureSpace(26);
    doc.rect(left, y, pageWidth, 22).fill(COLORS.softBlue);
    doc.fillColor(COLORS.primary).font("Helvetica-Bold").fontSize(8.5);
    let x = left + 6;
    for (const col of cols) {
      doc.text(col.label, x, y + 6, { width: col.width - 8, ellipsis: true });
      x += col.width;
    }
    y += 22;
  };

  const drawTableRow = (cols, values, idx) => {
    ensureSpace(24);
    const rowHeight = 22;
    if (idx % 2 === 1) {
      doc.rect(left, y, pageWidth, rowHeight).fill(COLORS.rowAlt);
    }
    doc
      .moveTo(left, y + rowHeight)
      .lineTo(left + pageWidth, y + rowHeight)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();

    let x = left + 6;
    for (let i = 0; i < cols.length; i++) {
      const val = values[i] ?? "-";
      const color = cols[i].colorFn ? cols[i].colorFn(val) : COLORS.ink;
      doc
        .fillColor(color)
        .font(cols[i].bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(8.5)
        .text(String(val), x, y + 6, {
          width: cols[i].width - 8,
          height: 14,
          ellipsis: true,
        });
      x += cols[i].width;
    }
    y += rowHeight;
  };

  // --- TOP BANNER ---
  doc.roundedRect(left, y, pageWidth, 66, 8).fill(COLORS.primary);
  doc
    .fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(20)
    .text("Medikto — Complete Health Summary", left + 18, y + 14);
  doc
    .fillColor("#DBEAFE")
    .font("Helvetica")
    .fontSize(9.5)
    .text(
      `Generated on ${formatDateTimeIST(new Date())} IST  |  Range: ${filters.dateRangeLabel || "All Time"}`,
      left + 18,
      y + 42
    );
  y += 78;

  // --- PATIENT INFO CARD ---
  doc
    .roundedRect(left, y, pageWidth, 56, 6)
    .fillAndStroke(COLORS.rowAlt, COLORS.border);
  const fullName = patient.firstName || patient.name || "Medikto Patient";
  const metaParts = [
    patient.age ? `Age: ${patient.age}` : null,
    patient.gender ? `Gender: ${patient.gender}` : null,
    patient.bloodGroup ? `Blood Group: ${patient.bloodGroup}` : null,
  ].filter(Boolean);

  doc
    .fillColor(COLORS.ink)
    .font("Helvetica-Bold")
    .fontSize(11.5)
    .text(fullName, left + 14, y + 10);
  doc
    .fillColor(COLORS.secondary)
    .font("Helvetica")
    .fontSize(9)
    .text(
      `Phone: ${patient.phone || "-"}   |   Email: ${patient.email || "-"}`,
      left + 14,
      y + 26
    );
  if (metaParts.length > 0) {
    doc
      .fillColor(COLORS.muted)
      .font("Helvetica")
      .fontSize(8.5)
      .text(metaParts.join("   •   "), left + 14, y + 40);
  }
  y += 68;

  // --- SUMMARY KPI STRIP ---
  const takenCount = doses.filter((d) => d.status === "taken").length;
  const totalScheduled = doses.filter((d) => ["taken", "missed"].includes(d.status)).length;
  const adherencePct = totalScheduled > 0 ? Math.round((takenCount / totalScheduled) * 100) : 0;
  const selfieCount = doses.filter((d) => d.confirmationMethod === "selfie" || d.verified).length;

  const kpis = [
    { label: "Medications", value: String(medications.length) },
    { label: "Adherence", value: totalScheduled > 0 ? `${adherencePct}%` : "N/A" },
    { label: "Selfie Verified", value: String(selfieCount) },
    { label: "Vitals Logged", value: String(vitals.length) },
    { label: "Reports & Rx", value: String(reports.length + prescriptions.length) },
  ];
  const kpiW = (pageWidth - 24) / kpis.length;
  kpis.forEach((k, idx) => {
    const kx = left + idx * (kpiW + 6);
    doc.roundedRect(kx, y, kpiW, 44, 6).fillAndStroke("#FFFFFF", COLORS.border);
    doc
      .fillColor(COLORS.primary)
      .font("Helvetica-Bold")
      .fontSize(14)
      .text(k.value, kx, y + 8, { width: kpiW, align: "center" });
    doc
      .fillColor(COLORS.muted)
      .font("Helvetica")
      .fontSize(7.5)
      .text(k.label, kx, y + 28, { width: kpiW, align: "center" });
  });
  y += 56;

  // --- SECTION 1: MEDICATIONS ---
  if (filters.includeMedications !== false) {
    drawSectionHeader(
      "Medications",
      `${medications.length} medication${medications.length === 1 ? "" : "s"} in schedule`
    );
    if (medications.length === 0) {
      doc
        .fillColor(COLORS.muted)
        .font("Helvetica-Oblique")
        .fontSize(9)
        .text("No medications recorded for this filter.", left + 12, y);
      y += 20;
    } else {
      const cols = [
        { label: "Medication", width: 135, bold: true },
        { label: "Dosage", width: 70 },
        { label: "Timings", width: 115 },
        { label: "Frequency", width: 65 },
        { label: "Status", width: 60 },
        { label: "Instructions", width: 70 },
      ];
      drawTableHeader(cols);
      medications.forEach((m, idx) => {
        const doseStr = m.dosage != null ? `${m.dosage} ${m.unit || ""}`.trim() : "-";
        const timingsStr = Array.isArray(m.timings) && m.timings.length ? m.timings.join(", ") : "-";
        drawTableRow(
          cols,
          [
            m.name || "-",
            doseStr,
            timingsStr,
            m.frequency || "daily",
            (m.status || "active").toUpperCase(),
            m.instructions || "-",
          ],
          idx
        );
      });
      y += 8;
    }
  }

  // --- SECTION 2: DOSE VERIFICATION & ADHERENCE ---
  if (filters.includeVerification !== false) {
    const missedCount = doses.filter((d) => d.status === "missed").length;
    const pendingCount = doses.filter((d) => d.status === "pending").length;
    drawSectionHeader(
      "Dose Verification & Adherence",
      `Taken: ${takenCount}  •  Missed: ${missedCount}  •  Pending: ${pendingCount}  •  Selfie Verified: ${selfieCount}`
    );

    if (doses.length === 0) {
      doc
        .fillColor(COLORS.muted)
        .font("Helvetica-Oblique")
        .fontSize(9)
        .text("No dose logs found in the selected date range.", left + 12, y);
      y += 20;
    } else {
      const cols = [
        { label: "Date", width: 72 },
        { label: "Slot", width: 62 },
        { label: "Medication", width: 130, bold: true },
        {
          label: "Status",
          width: 65,
          bold: true,
          colorFn: (v) =>
            v === "TAKEN"
              ? COLORS.greenText
              : v === "MISSED"
                ? COLORS.redText
                : COLORS.amberText,
        },
        { label: "Verification", width: 92 },
        { label: "Confirmed At", width: 94 },
      ];
      drawTableHeader(cols);
      doses.slice(0, 120).forEach((d, idx) => {
        const method =
          d.confirmationMethod === "selfie" || d.verified
            ? "Selfie Verified"
            : d.status === "taken"
              ? "Manual Tap"
              : "-";
        drawTableRow(
          cols,
          [
            d.date || "-",
            d.time || "-",
            d.name || d.medication?.name || "-",
            (d.status || "pending").toUpperCase(),
            method,
            d.takenAt || d.verifiedAt ? formatDateTimeIST(d.takenAt || d.verifiedAt) : "-",
          ],
          idx
        );
      });
      y += 8;
    }

    // Optional Selfie Proof Thumbnails
    if (filters.includeSelfieThumbnails && selfieThumbnails.length > 0) {
      ensureSpace(140);
      doc
        .fillColor(COLORS.teal)
        .font("Helvetica-Bold")
        .fontSize(10)
        .text(
          `Selfie Verification Proofs (${selfieThumbnails.length} most recent)`,
          left + 12,
          y + 4
        );
      y += 22;

      const thumbCols = 3;
      const cardW = (pageWidth - 20) / thumbCols;
      const cardH = 126;

      for (let i = 0; i < selfieThumbnails.length; i++) {
        const colIdx = i % thumbCols;
        if (colIdx === 0) {
          ensureSpace(cardH + 12);
        }
        const item = selfieThumbnails[i];
        const cx = left + colIdx * (cardW + 10);
        const cy = y;

        doc.roundedRect(cx, cy, cardW, cardH, 6).fillAndStroke("#FFFFFF", COLORS.border);
        try {
          doc.image(item.buffer, cx + 6, cy + 6, {
            fit: [cardW - 12, 82],
            align: "center",
            valign: "center",
          });
        } catch {
          doc
            .fillColor(COLORS.muted)
            .font("Helvetica")
            .fontSize(8)
            .text("Image unavailable", cx + 6, cy + 40, { width: cardW - 12, align: "center" });
        }
        doc
          .fillColor(COLORS.ink)
          .font("Helvetica-Bold")
          .fontSize(8)
          .text(item.medicineName || "Medication", cx + 6, cy + 94, {
            width: cardW - 12,
            ellipsis: true,
          });
        doc
          .fillColor(COLORS.muted)
          .font("Helvetica")
          .fontSize(7.5)
          .text(item.timestamp || "-", cx + 6, cy + 107, {
            width: cardW - 12,
            ellipsis: true,
          });

        if (colIdx === thumbCols - 1 || i === selfieThumbnails.length - 1) {
          y += cardH + 10;
        }
      }
    }
  }

  // --- SECTION 3: VITALS ---
  if (filters.includeVitals !== false) {
    drawSectionHeader(
      "Vitals Readings",
      `${vitals.length} reading${vitals.length === 1 ? "" : "s"} in selected range`
    );
    if (vitals.length === 0) {
      doc
        .fillColor(COLORS.muted)
        .font("Helvetica-Oblique")
        .fontSize(9)
        .text("No vital readings recorded in the selected date range.", left + 12, y);
      y += 20;
    } else {
      const cols = [
        { label: "Recorded At", width: 120 },
        { label: "Vital Type", width: 105, bold: true },
        { label: "Reading", width: 110, bold: true },
        { label: "Status", width: 75 },
        { label: "Notes", width: 105 },
      ];
      drawTableHeader(cols);
      vitals.slice(0, 100).forEach((v, idx) => {
        drawTableRow(
          cols,
          [
            formatDateTimeIST(v.recordedAt || v.createdAt),
            getVitalLabel(v.type),
            getVitalReading(v),
            getVitalStatus(v),
            v.notes || "-",
          ],
          idx
        );
      });
      y += 8;
    }
  }

  // --- SECTION 4: MEDICAL REPORTS & PRESCRIPTIONS ---
  if (filters.includeReports !== false) {
    const combinedDocs = [
      ...reports.map((r) => ({
        date: r.date || r.createdAt,
        category: "Medical Report",
        title: r.title || "-",
        type: (r.type || "medical").toUpperCase(),
        status: (r.condition || "normal").toUpperCase(),
        notes: r.description || "-",
      })),
      ...prescriptions.map((p) => ({
        date: p.createdAt,
        category: "Prescription",
        title: p.medicineName || "-",
        type: "PRESCRIPTION",
        status: p.fileUrl ? "ATTACHED" : "LOGGED",
        notes: p.dosageInstructions || "-",
      })),
    ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    drawSectionHeader(
      "Medical Reports & Prescriptions",
      `${reports.length} report${reports.length === 1 ? "" : "s"}  •  ${prescriptions.length} prescription${prescriptions.length === 1 ? "" : "s"}`
    );

    if (combinedDocs.length === 0) {
      doc
        .fillColor(COLORS.muted)
        .font("Helvetica-Oblique")
        .fontSize(9)
        .text("No medical reports or prescriptions in the selected date range.", left + 12, y);
      y += 20;
    } else {
      const cols = [
        { label: "Date", width: 75 },
        { label: "Category", width: 85 },
        { label: "Title / Medicine", width: 135, bold: true },
        { label: "Type", width: 70 },
        { label: "Condition", width: 65 },
        { label: "Notes", width: 85 },
      ];
      drawTableHeader(cols);
      combinedDocs.slice(0, 100).forEach((item, idx) => {
        drawTableRow(
          cols,
          [
            formatDateIST(item.date),
            item.category,
            item.title,
            item.type,
            item.status,
            item.notes,
          ],
          idx
        );
      });
    }
  }

  // --- PAGE FOOTERS ---
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc
      .moveTo(left, 800)
      .lineTo(left + pageWidth, 800)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();
    doc
      .fillColor(COLORS.muted)
      .font("Helvetica")
      .fontSize(8)
      .text(
        "Confidential Medical Summary — Generated by Medikto Health Platform",
        left,
        806,
        { width: 380 }
      );
    doc.text(`Page ${i + 1} of ${range.count}`, left + 390, 806, {
      width: 125,
      align: "right",
    });
  }

  doc.end();
};

module.exports = { generateFullHealthPdfStream };
