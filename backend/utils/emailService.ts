import nodemailer from "nodemailer";

export async function sendOtpEmail(email: string, otpCode: string): Promise<{ success: boolean; mode: "production" | "sandbox" }> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });

    const mailOptions = {
      from: `"Intern Area Secure Services" <${user}>`,
      to: email,
      subject: "🔐 Your Intern Area Security Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h2 style="color: #2563eb; margin-top: 0; font-size: 20px; text-align: center;">Intern Area Secure verification</h2>
          <p>Hello Ganga,</p>
          <p>You requested an authentication or high-security action on your Intern Area profile. Please use the verification code below to authorize this request:</p>
          <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 18px; text-align: center; margin: 24px 0;">
            <span style="font-size: 36px; font-weight: 800; letter-spacing: 6px; color: #1e3a8a;">${otpCode}</span>
          </div>
          <p style="font-size: 12px; color: #64748b; line-height: 1.5;">This code is strictly confidential and will expire in <strong>10 minutes</strong>. If you did not make this request, please ignore this email.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
          <p style="font-size: 11px; text-align: center; color: #94a3b8;">Intern Area Team • Powered by InternSync</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, mode: "production" };
  } else {
    return { success: true, mode: "sandbox" };
  }
}
