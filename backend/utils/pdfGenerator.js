const PDFDocument = require("pdfkit");

const streamPassPdf = (res, passDoc) => {
  const doc = new PDFDocument({ size: [350, 500], margin: 24 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=${passDoc.passCode}.pdf`);
  doc.pipe(res);

  doc.rect(12, 12, 326, 476).stroke("#1e293b");
  doc.fontSize(18).fillColor("#0f172a").text("VISITOR PASS", { align: "center" });
  doc.fontSize(10).fillColor("#64748b").text("Official Entry Badge", { align: "center" });
  doc.moveDown(1);

  doc.fontSize(12).fillColor("#0f172a").text(`Pass Code: ${passDoc.passCode}`);
  doc.text(`Visitor: ${passDoc.visitor?.fullName || "Guest"}`);
  doc.text(`Company: ${passDoc.visitor?.company || "N/A"}`);
  doc.text(`Phone: ${passDoc.visitor?.phone || "N/A"}`);
  doc.text(`Host: ${passDoc.host?.name || "Staff"} (${passDoc.host?.department || ""})`);
  doc.text(`Status: ${passDoc.status.toUpperCase()}`);
  doc.text(`Valid Until: ${new Date(passDoc.validUntil).toLocaleString()}`);
  doc.moveDown(1);

  if (passDoc.qrCodeDataUrl) {
    const base64Data = passDoc.qrCodeDataUrl.replace(/^data:image\/png;base64,/, "");
    const imgBuffer = Buffer.from(base64Data, "base64");
    doc.image(imgBuffer, 100, 275, { width: 150, height: 150 });
  }

  doc.fontSize(9).fillColor("#475569").text("Present this QR badge at Security Frontdesk.", 24, 445, { align: "center" });
  doc.end();
};

module.exports = { streamPassPdf };
