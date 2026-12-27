const mongoose = require("mongoose");

const visitorSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    company: { type: String, default: "Individual" },
    idProofType: { type: String, default: "Government ID" },
    idProofNumber: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Visitor", visitorSchema);
