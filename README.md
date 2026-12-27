# Visitor Pass Management System (MERN Stack)

A full-stack **Visitor Pass Management System** built with **MongoDB, Express.js, React, and Node.js**. It digitizes visitor registration, appointment approvals, QR-coded digital pass generation, PDF badge downloads, security check-in/check-out scan logging, and CSV reporting.

## Features
- **JWT Authentication & Role-Based Access Control:** Supports `Admin`, `Security / Frontdesk`, `Employee / Host`, and `Visitor` roles.
- **Visitor Pre-Registration & Walk-In Registration:** Captures visitor details, ID proof, and photo uploads (`Multer`).
- **Appointment Workflow & OTP:** Hosts or Admins approve/reject visits, automatically generating a unique `Pass` with a scannable QR code (`qrcode`) and sending email/SMS notifications (`Nodemailer`).
- **Downloadable PDF Badges:** Generates printable visitor badges (`PDFKit`) with visitor details and embedded QR code.
- **Security QR Check-In / Check-Out Scanner:** Logs entry and exit timestamps in MongoDB (`CheckLogs`).
- **Analytics & Reports Dashboard:** Real-time visitor stats, search, action filters, and one-click CSV export.

## Project Structure
```text
visitor-pass-mern/
├── backend/
│   ├── models/          # User, Visitor, Appointment, Pass, CheckLog schemas
│   ├── middleware/      # JWT verification & role authorization
│   ├── routes/          # authRoutes, visitorRoutes, appointmentRoutes, passRoutes
│   ├── utils/           # PDF badge generator & email/SMS notifier
│   ├── seed.js          # Demo data seeder
│   └── server.js        # Express entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios client with JWT interceptor
│   │   ├── components/  # Dashboard, Appointments, Digital Passes, QR Scanner, Visitor Form, Admin Staff
│   │   └── context/     # AuthContext state management
└── README.md
```

## How to Run Locally

### 1. Backend Setup
```bash
cd backend
npm install
npm run seed   # Populates demo users, visitors, appointments, pass VP-100701, and scan logs
npm run dev    # Starts Express API on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev    # Starts React app on http://localhost:5173
```

## Demo Login Credentials (Password: `password123`)
- **Admin:** `admin@visitorpass.com`
- **Security Frontdesk:** `security@visitorpass.com`
- **Employee / Host:** `employee@visitorpass.com`
- **Visitor:** `visitor@visitorpass.com`

## Project Links & Demo Video
- **GitHub Repository:** https://github.com
- **Demo Video (Google Drive):** https://drive.google.com/drive/folders/1oQUC4sOE3jMY_kuFK-z2A3_p185lHVJ5?usp=sharing

---

