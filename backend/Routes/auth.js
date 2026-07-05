const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const PasswordReset = require("../Model/PasswordReset");
const LoginHistory = require("../Model/LoginHistory");
const Language = require("../Model/Language");
const {
  generateRandomPassword,
} = require("../utils/passwordGenerator");
const { generateOTP, isOTPExpired } = require("../utils/otpGenerator");
const {
  isWithinMobileLoginWindow,
} = require("../utils/timeWindow");
const { sendOTPEmail, sendPasswordResetEmail } = require("../utils/emailService");
const {
  parseUserAgent,
  extractLocationInfo,
} = require("../utils/deviceInfo");

// 1. Forgot Password - Request OTP
router.post("/forgot-password-request", async (req, res) => {
  try {
    const { emailOrPhone } = req.body;

    if (!emailOrPhone) {
      return res
        .status(400)
        .json({ message: "Email or phone number is required" });
    }

    // Check if user already requested password reset today
    const resetRequest = await PasswordReset.findOne({
      $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
      createdAt: {
        $gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    });

    if (resetRequest) {
      return res.status(429).json({
        message: "You can use this option only once per day.",
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const resetToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save password reset request
    const passwordReset = new PasswordReset({
      email: emailOrPhone.includes("@") ? emailOrPhone : undefined,
      phone: !emailOrPhone.includes("@") ? emailOrPhone : undefined,
      resetToken: crypto.createHash("sha256").update(resetToken).digest("hex"),
      resetTokenExpiresAt: expiresAt,
      lastResetRequestAt: new Date(),
    });

    await passwordReset.save();

    // Send OTP email
    if (emailOrPhone.includes("@")) {
      const result = await sendOTPEmail(
        emailOrPhone,
        otp,
        "password_reset"
      );
      if (!result.success) {
        return res
          .status(500)
          .json({ message: "Failed to send OTP email" });
      }
    }
    // For phone, in real app would send SMS

    res.json({
      message: "OTP sent successfully",
      resetToken: resetToken,
    });
  } catch (error) {
    console.error("Error in forgot password request:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 2. Verify OTP and set new password
router.post("/reset-password", async (req, res) => {
  try {
    const { resetToken, otp, newPassword } = req.body;

    if (!resetToken || !otp || !newPassword) {
      return res.status(400).json({
        message: "Reset token, OTP, and new password are required",
      });
    }

    const passwordReset = await PasswordReset.findOne({
      resetToken: crypto.createHash("sha256").update(resetToken).digest("hex"),
      status: "pending",
    });

    if (!passwordReset) {
      return res.status(404).json({ message: "Invalid or expired reset token" });
    }

    if (isOTPExpired(passwordReset.resetTokenExpiresAt)) {
      return res.status(410).json({ message: "Reset token has expired" });
    }

    // Update password and mark as completed
    // In real app, this would update the user's password in the User model
    passwordReset.newPassword = newPassword;
    passwordReset.status = "completed";
    passwordReset.completedAt = new Date();
    await passwordReset.save();

    res.json({
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 3. Track login - Store device and browser info
router.post("/track-login", async (req, res) => {
  try {
    const {
      userId,
      userAgent,
      ipAddress,
    } = req.body;

    if (!userId || !userAgent) {
      return res.status(400).json({
        message: "User ID and User Agent are required",
      });
    }

    const deviceInfo = parseUserAgent(userAgent);
    const locationInfo = extractLocationInfo(ipAddress);

    // Check if mobile login is within allowed time window
    if (deviceInfo.deviceType === "mobile") {
      if (!isWithinMobileLoginWindow()) {
        return res.status(403).json({
          message: "Mobile login is only allowed between 10:00 AM and 1:00 PM IST",
          deviceType: deviceInfo.deviceType,
        });
      }
    }

    // Check if Chrome browser requires OTP
    if (deviceInfo.browser === "Chrome") {
      const otp = generateOTP();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      const loginHistory = new LoginHistory({
        userId,
        browser: deviceInfo.browser,
        os: deviceInfo.os,
        deviceType: deviceInfo.deviceType,
        ipAddress: ipAddress,
        location: locationInfo,
        status: "pending",
        otpToken: crypto
          .createHash("sha256")
          .update(otp)
          .digest("hex"),
        otpExpiresAt: otpExpiresAt,
        loginAttemptedAt: new Date(),
      });

      await loginHistory.save();

      // Send OTP email
      // Note: In real app, get user email from User model
      await sendOTPEmail(req.body.email, otp, "login");

      return res.status(202).json({
        message: "OTP sent to your registered email for verification",
        requiresOTP: true,
        loginHistoryId: loginHistory._id,
      });
    }

    // For other browsers, create successful login record
    const loginHistory = new LoginHistory({
      userId,
      browser: deviceInfo.browser,
      os: deviceInfo.os,
      deviceType: deviceInfo.deviceType,
      ipAddress: ipAddress,
      location: locationInfo,
      status: "success",
      loginSuccessAt: new Date(),
      otpVerified: true,
    });

    await loginHistory.save();

    res.json({
      message: "Login tracked successfully",
      loginHistoryId: loginHistory._id,
    });
  } catch (error) {
    console.error("Error tracking login:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 4. Verify Chrome login OTP
router.post("/verify-login-otp", async (req, res) => {
  try {
    const { loginHistoryId, otp } = req.body;

    if (!loginHistoryId || !otp) {
      return res.status(400).json({
        message: "Login History ID and OTP are required",
      });
    }

    const loginHistory = await LoginHistory.findById(loginHistoryId);

    if (!loginHistory) {
      return res.status(404).json({ message: "Login history not found" });
    }

    if (isOTPExpired(loginHistory.otpExpiresAt)) {
      loginHistory.status = "blocked";
      await loginHistory.save();
      return res.status(410).json({ message: "OTP has expired" });
    }

    const hashedOtp = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");
    if (loginHistory.otpToken !== hashedOtp) {
      return res.status(401).json({ message: "Invalid OTP" });
    }

    // Mark OTP as verified and update status to success
    loginHistory.otpVerified = true;
    loginHistory.status = "verified";
    loginHistory.loginSuccessAt = new Date();
    await loginHistory.save();

    res.json({
      message: "Login verified successfully",
      loginHistoryId: loginHistory._id,
    });
  } catch (error) {
    console.error("Error verifying login OTP:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 5. Get login history for user
router.get("/login-history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const loginHistory = await LoginHistory.find({ userId })
      .sort({ loginAttemptedAt: -1 })
      .limit(20);

    res.json({
      message: "Login history retrieved",
      loginHistory,
    });
  } catch (error) {
    console.error("Error fetching login history:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 6. Request language change to French with OTP
router.post("/request-french-change", async (req, res) => {
  try {
    const { userId, email } = req.body;

    if (!userId || !email) {
      return res.status(400).json({
        message: "User ID and email are required",
      });
    }

    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    let language = await Language.findOne({ userId });

    if (!language) {
      language = new Language({ userId });
    }

    language.frenchOtpToken = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");
    language.frenchOtpExpiresAt = otpExpiresAt;
    language.frenchOtpVerified = false;

    await language.save();

    // Send OTP email
    const result = await sendOTPEmail(email, otp, "language_change");

    if (!result.success) {
      return res.status(500).json({ message: "Failed to send OTP email" });
    }

    res.json({
      message: "OTP sent to your email for language change verification",
    });
  } catch (error) {
    console.error("Error requesting French language change:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 7. Verify French change OTP and update language
router.post("/verify-french-change", async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({
        message: "User ID and OTP are required",
      });
    }

    const language = await Language.findOne({ userId });

    if (!language) {
      return res.status(404).json({ message: "Language preference not found" });
    }

    if (isOTPExpired(language.frenchOtpExpiresAt)) {
      return res.status(410).json({ message: "OTP has expired" });
    }

    const hashedOtp = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");
    if (language.frenchOtpToken !== hashedOtp) {
      return res.status(401).json({ message: "Invalid OTP" });
    }

    // Update language to French
    language.preferredLanguage = "French";
    language.frenchOtpVerified = true;
    language.updatedAt = new Date();

    await language.save();

    res.json({
      message: "Language changed to French successfully",
      preferredLanguage: language.preferredLanguage,
    });
  } catch (error) {
    console.error("Error verifying French change:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 8. Change language preference
router.post("/change-language", async (req, res) => {
  try {
    const { userId, language } = req.body;

    if (!userId || !language) {
      return res.status(400).json({
        message: "User ID and language are required",
      });
    }

    const validLanguages = [
      "English",
      "Spanish",
      "Hindi",
      "Portuguese",
      "Chinese",
      "French",
    ];
    if (!validLanguages.includes(language)) {
      return res.status(400).json({
        message: `Invalid language. Supported languages: ${validLanguages.join(", ")}`,
      });
    }

    // Special handling for French
    if (language === "French") {
      return res.status(400).json({
        message:
          "To change to French, please use the request-french-change endpoint",
      });
    }

    let languagePreference = await Language.findOne({ userId });

    if (!languagePreference) {
      languagePreference = new Language({ userId });
    }

    languagePreference.preferredLanguage = language;
    languagePreference.updatedAt = new Date();

    await languagePreference.save();

    res.json({
      message: "Language preference updated",
      preferredLanguage: language,
    });
  } catch (error) {
    console.error("Error changing language:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
