require("dotenv").config();
const mongoose = require("mongoose");
const QRCode = require("qrcode");
const User = require("./models/User");
const Visitor = require("./models/Visitor");
const Appointment = require("./models/Appointment");
const Pass = require("./models/Pass");
const CheckLog = require("./models/CheckLog");

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB for seeding...");

    await Promise.all([
      User.deleteMany({}),
      Visitor.deleteMany({}),
      Appointment.deleteMany({}),
      Pass.deleteMany({}),
      CheckLog.deleteMany({})
    ]);

    const admin = await User.create({
      name: "Admin User",
      email: "admin@visitorpass.com",
      password: "password123",
      role: "admin",
      department: "Administration",
      phone: "9876543210"
    });

    const security = await User.create({
      name: "Frontdesk Security",
      email: "security@visitorpass.com",
      password: "password123",
      role: "security",
      department: "Security Gate 1",
      phone: "9876543211"
    });

    const employee = await User.create({
      name: "Rahul Sharma",
      email: "employee@visitorpass.com",
      password: "password123",
      role: "employee",
      department: "Engineering",
      phone: "9876543212"
    });

    const visitorUser = await User.create({
      name: "Priya Patel",
      email: "visitor@visitorpass.com",
      password: "password123",
      role: "visitor",
      phone: "9876543213"
    });

    const visitor1 = await Visitor.create({
      fullName: "Priya Patel",
      email: "visitor@visitorpass.com",
      phone: "9876543213",
      company: "Acme Solutions",
      idProofType: "Aadhaar / ID",
      idProofNumber: "ID-889922",
      userId: visitorUser._id
    });

    const visitor2 = await Visitor.create({
      fullName: "Amit Verma",
      email: "amit.verma@example.com",
      phone: "9876543214",
      company: "CloudTech Corp",
      idProofType: "Passport",
      idProofNumber: "P-441122"
    });

    const appt1 = await Appointment.create({
      visitor: visitor1._id,
      host: employee._id,
      purpose: "Product Architecture Review",
      scheduledDate: new Date(),
      status: "approved",
      otpCode: "482910"
    });

    await Appointment.create({
      visitor: visitor2._id,
      host: employee._id,
      purpose: "Vendor Onboarding Meeting",
      scheduledDate: new Date(Date.now() + 86400000),
      status: "pending",
      otpCode: "739104"
    });

    const passCode = "VP-100701";
    const qrCodeDataUrl = await QRCode.toDataURL(passCode);
    const pass1 = await Pass.create({
      passCode,
      appointment: appt1._id,
      visitor: visitor1._id,
      host: employee._id,
      issuedBy: security._id,
      qrCodeDataUrl,
      validUntil: new Date(Date.now() + 12 * 60 * 60 * 1000),
      status: "checked-in"
    });

    await CheckLog.create({
      pass: pass1._id,
      visitor: visitor1._id,
      scannedBy: security._id,
      action: "check-in",
      gate: "Main Lobby Gate"
    });

    console.log("Demo data seeded successfully!");
    console.log("Demo Accounts (Password: password123):");
    console.log(" - Admin: admin@visitorpass.com");
    console.log(" - Security: security@visitorpass.com");
    console.log(" - Employee: employee@visitorpass.com");
    console.log(" - Visitor: visitor@visitorpass.com");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
};

seedDatabase();
