const mongoose = require("mongoose");

const passSchema = new mongoose.Schema(
  {
    passCode: { type: String, required: true, unique: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true },
    visitor: { type: mongoose.Schema.Types.ObjectId, ref: "Visitor", required: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    qrCodeDataUrl: { type: String, required: true },
    validFrom: { type: Date, default: Date.now },
    validUntil: { type: Date, required: true },
    status: {
      type: String,
      enum: ["active", "checked-in", "checked-out", "expired", "revoked"],
      default: "active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pass", passSchema);
