const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendPasswordResetEmail = async (email, resetLink) => {
  await transporter.sendMail({
    from: `"TaskFlow" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Reset your TaskFlow password",

    html: `
      <h2>Reset your TaskFlow password</h2>

      <p>
        We received a request to reset your TaskFlow password.
      </p>

      <p>
        Click the button below to create a new password.
      </p>

      <a
        href="${resetLink}"
        style="
          display:inline-block;
          padding:12px 20px;
          background:#2563eb;
          color:white;
          text-decoration:none;
          border-radius:6px;
        "
      >
        Reset Password
      </a>

      <p>
        This link will expire in 15 minutes.
      </p>

      <p>
        If you did not request this, you can safely ignore this email.
      </p>
    `
  });
};

module.exports = {
  sendPasswordResetEmail
};