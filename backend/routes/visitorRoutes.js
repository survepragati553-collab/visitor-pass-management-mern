const express = require("express");
const multer = require("multer");
const path = require("path");
const Visitor = require("../models/Visitor");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, `${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage });

router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const { fullName, email, phone, company, idProofType, idProofNumber, userId } = req.body;
    if (!fullName || !email || !phone) {
      return res.status(400).json({ message: "Full name, email, and phone are required" });
    }
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : req.body.photoUrl || "";
    const visitor = await Visitor.create({
      fullName,
      email,
      phone,
      company,
      idProofType,
      idProofNumber,
      photoUrl,
      userId: userId || null
    });
    res.status(201).json(visitor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    const q = req.query.search
      ? {
          $or: [
            { fullName: { $regex: req.query.search, $options: "i" } },
            { email: { $regex: req.query.search, $options: "i" } },
            { phone: { $regex: req.query.search, $options: "i" } }
          ]
        }
      : {};
    const visitors = await Visitor.find(q).sort({ createdAt: -1 });
    res.json(visitors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
