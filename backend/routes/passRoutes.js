const express = require("express");
const QRCode = require("qrcode");
const Pass = require("../models/Pass");
const CheckLog = require("../models/CheckLog");
const Visitor = require("../models/Visitor");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { streamPassPdf } = require("../utils/pdfGenerator");

const router = express.Router();

// Get all passes (or visitor's own passes)
router.get("/", protect, async (req, res) => {
  try {
    const query = {};
    if (req.user.role === "visitor") {
      const v = await Visitor.findOne({ email: req.user.email });
      query.visitor = v ? v._id : null;
    }
    if (req.query.status) query.status = req.query.status;

    const passes = await Pass.find(query)
      .populate("visitor")
      .populate("host", "name email department")
      .populate("appointment")
      .sort({ createdAt: -1 });
    res.json(passes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Download PDF Badge
router.get("/:id/pdf", async (req, res) => {
  try {
    const passDoc = await Pass.findById(req.params.id).populate("visitor").populate("host", "name department");
    if (!passDoc) return res.status(404).json({ message: "Pass not found" });
    streamPassPdf(res, passDoc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// QR Scan Check-In / Check-Out (Security / Admin)
router.post("/scan", protect, authorizeRoles("security", "admin"), async (req, res) => {
  try {
    const { passCode, action, gate } = req.body;
    if (!passCode || !["check-in", "check-out"].includes(action)) {
      return res.status(400).json({ message: "passCode and valid action (check-in / check-out) are required" });
    }

    const passDoc = await Pass.findOne({ passCode: passCode.trim() }).populate("visitor").populate("host", "name department");
    if (!passDoc) return res.status(404).json({ message: "Invalid Pass Code" });

    if (passDoc.status === "revoked" || passDoc.status === "expired") {
      return res.status(400).json({ message: `Pass is ${passDoc.status}` });
    }

    passDoc.status = action === "check-in" ? "checked-in" : "checked-out";
    await passDoc.save();

    const log = await CheckLog.create({
      pass: passDoc._id,
      visitor: passDoc.visitor._id,
      scannedBy: req.user._id,
      action,
      gate: gate || "Main Gate"
    });

    res.json({ message: `Visitor ${action} recorded`, pass: passDoc, log });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get Check-In / Check-Out Logs & Dashboard Analytics
router.get("/logs/all", protect, async (req, res) => {
  try {
    const logs = await CheckLog.find()
      .populate("visitor", "fullName email phone company")
      .populate("pass", "passCode status")
      .populate("scannedBy", "name role")
      .sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
