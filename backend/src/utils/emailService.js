
const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp-relay.brevo.com",
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 20000,
});

const verifyEmailService = async () => {
  console.log("Checking Brevo SMTP connection...");

  await transporter.verify();

  console.log("Email service connected successfully");
};


const sendPasswordResetEmail = async (email, resetLink) => {
  try {
    await transporter.sendMail({
      from: `"TaskFlow" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: email,
      subject: "Reset your TaskFlow password",
      html: `
        <h2>Reset your TaskFlow password</h2>
        <p>We received a request to reset your TaskFlow password.</p>
        <p>Click the button below to create a new password.</p>
        <a href="${resetLink}" style="
          display:inline-block;
          padding:12px 20px;
          background:#2563eb;
          color:white;
          text-decoration:none;
          border-radius:6px;
        ">
          Reset Password
        </a>
        <p>This link will expire in 15 minutes.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      `,
    });

    console.log("Password reset email sent successfully");
  } catch (error) {
    console.error("Password reset email failed:", error.message);
    throw error;
  }
};

module.exports = {
  sendPasswordResetEmail,
  verifyEmailService,
};
