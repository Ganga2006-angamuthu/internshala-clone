const nodemailer = require("nodemailer");
require("dotenv").config();

// Create transporter using Gmail
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASSWORD, // Use app-specific password for Gmail
  },
});

// Send OTP email
async function sendOTPEmail(email, otp, purpose = "verification") {
  const subject =
    purpose === "password_reset" ? "Password Reset OTP" : "Email Verification OTP";

  const htmlContent = `
    <h2>${subject}</h2>
    <p>Your OTP is: <strong>${otp}</strong></p>
    <p>This OTP will expire in 10 minutes.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: email,
      subject: subject,
      html: htmlContent,
    });
    return { success: true, message: "OTP sent successfully" };
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return { success: false, error: error.message };
  }
}

// Send password reset email
async function sendPasswordResetEmail(email, resetToken, resetLink) {
  const htmlContent = `
    <h2>Password Reset Request</h2>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <p><a href="${resetLink}" style="padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
    <p>This link will expire in 1 hour.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: email,
      subject: "Password Reset Request",
      html: htmlContent,
    });
    return { success: true, message: "Password reset email sent successfully" };
  } catch (error) {
    console.error("Error sending password reset email:", error);
    return { success: false, error: error.message };
  }
}

// Send invoice email
async function sendInvoiceEmail(email, invoiceData) {
  const {
    invoiceNumber,
    planName,
    amount,
    currency,
    paymentDate,
    invoiceUrl,
  } = invoiceData;

  const htmlContent = `
    <h2>Payment Invoice</h2>
    <p>Thank you for your purchase!</p>
    <table style="border-collapse: collapse; width: 100%; margin: 20px 0;">
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 10px;"><strong>Invoice Number:</strong></td>
        <td style="padding: 10px;">${invoiceNumber}</td>
      </tr>
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 10px;"><strong>Plan:</strong></td>
        <td style="padding: 10px;">${planName}</td>
      </tr>
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 10px;"><strong>Amount:</strong></td>
        <td style="padding: 10px;">${currency} ${amount}</td>
      </tr>
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 10px;"><strong>Payment Date:</strong></td>
        <td style="padding: 10px;">${paymentDate}</td>
      </tr>
    </table>
    ${
      invoiceUrl
        ? `<p><a href="${invoiceUrl}" style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px;">Download Invoice</a></p>`
        : ""
    }
  `;

  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: email,
      subject: `Invoice #${invoiceNumber}`,
      html: htmlContent,
    });
    return { success: true, message: "Invoice email sent successfully" };
  } catch (error) {
    console.error("Error sending invoice email:", error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendOTPEmail,
  sendPasswordResetEmail,
  sendInvoiceEmail,
};
