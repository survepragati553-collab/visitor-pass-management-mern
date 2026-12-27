const express = require("express");
const QRCode = require("qrcode");
const Appointment = require("../models/Appointment");
const Visitor = require("../models/Visitor");
const Pass = require("../models/Pass");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const { sendNotification } = require("../utils/notifications");

const router = express.Router();

// Pre-register / Book Appointment (Visitor, Employee, Security, Admin)
router.post("/", async (req, res) => {
  try {
    const { fullName, email, phone, company, purpose, scheduledDate, hostId, notes } = req.body;
    if (!fullName || !email || !phone || !purpose || !scheduledDate || !hostId) {
      return res.status(400).json({ message: "All visitor, host, purpose, and date fields are required" });
    }

    let visitor = await Visitor.findOne({ email });
    if (!visitor) {
      visitor = await Visitor.create({ fullName, email, phone, company });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const appointment = await Appointment.create({
      visitor: visitor._id,
      host: hostId,
      purpose,
      scheduledDate,
      otpCode,
      notes
    });

    await sendNotification({
      toEmail: email,
      toPhone: phone,
      subject: "Visitor Appointment Requested",
      message: `Hello ${fullName}, your visit request for "${purpose}" is pending approval. OTP: ${otpCode}`
    });

    const populated = await Appointment.findById(appointment._id).populate("visitor").populate("host", "name email department");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get Appointments (filtered by role)
router.get("/", protect, async (req, res) => {
  try {
    const query = {};
    if (req.user.role === "employee") {
      query.host = req.user._id;
    } else if (req.user.role === "visitor") {
      const v = await Visitor.findOne({ email: req.user.email });
      query.visitor = v ? v._id : null;
    }
    if (req.query.status) query.status = req.query.status;

    const appointments = await Appointment.find(query)
      .populate("visitor")
      .populate("host", "name email department")
      .sort({ scheduledDate: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve / Reject Appointment & Auto-Issue Pass on Approval
router.patch("/:id/status", protect, authorizeRoles("admin", "employee", "security"), async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be approved or rejected" });
    }

    const appointment = await Appointment.findById(req.params.id).populate("visitor").populate("host");
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    appointment.status = status;
    await appointment.save();

    let createdPass = null;
    if (status === "approved") {
      const existingPass = await Pass.findOne({ appointment: appointment._id });
      if (!existingPass) {
        const passCode = `VP-${Date.now().toString().slice(-6)}`;
        const qrCodeDataUrl = await QRCode.toDataURL(passCode);
        const validUntil = new Date(new Date(appointment.scheduledDate).getTime() + 12 * 60 * 60 * 1000);

        createdPass = await Pass.create({
          passCode,
          appointment: appointment._id,
          visitor: appointment.visitor._id,
          host: appointment.host._id,
          issuedBy: req.user._id,
          qrCodeDataUrl,
          validUntil
        });
      }
    }

    await sendNotification({
      toEmail: appointment.visitor.email,
      toPhone: appointment.visitor.phone,
      subject: `Visitor Appointment ${status.toUpperCase()}`,
      message: `Your visit has been ${status}.${createdPass ? ` Pass Code: ${createdPass.passCode}` : ""}`
    });

    res.json({ appointment, pass: createdPass });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
