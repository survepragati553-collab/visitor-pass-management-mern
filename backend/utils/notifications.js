const nodemailer = require("nodemailer");

const sendNotification = async ({ toEmail, toPhone, subject, message }) => {
  console.log(`[NOTIFICATION] Email -> ${toEmail} | SMS -> ${toPhone || "N/A"} | ${subject}: ${message}`);
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return { delivered: true, simulated: true };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
    await transporter.sendMail({
      from: `"Visitor Pass System" <${process.env.SMTP_USER}>`,
      to: toEmail,
      subject,
      text: message
    });
    return { delivered: true, simulated: false };
  } catch (error) {
    console.error("Email send failed:", error.message);
    return { delivered: false, error: error.message };
  }
};

module.exports = { sendNotification };
