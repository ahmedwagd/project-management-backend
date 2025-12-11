import dotenv from "dotenv";
import nodemailer from "nodemailer";
dotenv.config();

const { MAILTRAP_SMTP_HOST, MAILTRAP_PORT, MAILTRAP_USER, MAILTRAP_PASSWORD } =
  process.env;

const transporter = nodemailer.createTransport({
  host: MAILTRAP_SMTP_HOST,
  port: Number(MAILTRAP_PORT) || 587,
  secure: false,
  auth: {
    user: MAILTRAP_USER,
    pass: MAILTRAP_PASSWORD,
  },
});

// verify connection once at startup
transporter.verify((error, success) => {
  if (error) console.error("❌ SMTP connection failed:", error.message);
  else console.log("✅ Mailtrap is ready for duty");
});

// sign up email

export default transporter;
