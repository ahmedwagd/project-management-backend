import dotenv from "dotenv";
import transporter from "../services/mail.service.js";
dotenv.config();

const { CLIENT_URL, MAIL_DOMAIN } = process.env;

if (!CLIENT_URL || !MAIL_DOMAIN) {
  console.error(
    "❌ CLIENT_URL or MAIL_DOMAIN is not set in environment variables"
  );
  process.exit(1);
}

// send email function
async function sendEmail(to, subject, html) {
  try {
    const mailOptions = {
      from: MAIL_DOMAIN || "no-reply@example.com",
      to,
      subject,
      html,
    };
    const info = await transporter.sendMail(mailOptions);
    console.log("📨 Email sent:", info.messageId);
  } catch (err) {
    console.error("❌ Failed to send email:", err);
  }
}

async function sendSignUpEmail(email, token) {
  const verificationLink = `${CLIENT_URL}/verify-email?token=${token}`;
  try {
    const info = await transporter.sendMail({
      from: `TaskMaster <${MAIL_DOMAIN || "no-reply@example.com"}>`,
      to: email,
      subject: "Verify Your Email",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
          <h2 style="color: #1a73e8;">Welcome to TaskMaster!</h2>
          <p>Hi there,</p>
          <p>Thank you for signing up. Please verify your email to activate your account.</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${verificationLink}" 
               style="background-color: #1a73e8; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 6px; display: inline-block;">
              Verify Email
            </a>
          </p>
          <p>If the button above doesn't work, copy and paste this link into your browser:</p>
          <p><a href="${verificationLink}">${verificationLink}</a></p>
          <p>Thanks,<br/>The TaskMaster Team</p>
        </div>
      `,
    });
    console.log("📨 Email sent:", info.messageId);
    return true;
  } catch (err) {
    console.error("❌ Failed to send sign-up email:", err);
    return false;
  }
}

export { sendEmail, sendSignUpEmail };
