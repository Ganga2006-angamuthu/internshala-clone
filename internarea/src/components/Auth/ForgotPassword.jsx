import React, { useState } from "react";
import axios from "axios";
import "./ForgotPassword.css";

const ForgotPassword = ({ onSuccess, onCancel }) => {
  const [step, setStep] = useState("request"); // request, verify, complete
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError(null);

    if (!emailOrPhone.trim()) {
      setError("Please enter your email or phone number");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE}/auth/forgot-password-request`,
        { emailOrPhone }
      );

      setResetToken(response.data.resetToken);
      setStep("verify");
      setSuccessMessage("Check your email for the OTP");
    } catch (err) {
      const message = err.response?.data?.message || "Failed to request password reset";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError(null);

    if (!otp.trim()) {
      setError("Please enter the OTP");
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError("Please enter and confirm your new password");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/auth/reset-password`, {
        resetToken,
        otp,
        newPassword,
      });

      setStep("complete");
      setSuccessMessage("Password reset successfully!");
      setTimeout(() => {
        onSuccess?.();
      }, 2000);
    } catch (err) {
      const message = err.response?.data?.message || "Failed to reset password";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const generatePassword = () => {
    // Generate a random password with only uppercase and lowercase letters
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(password);
    setConfirmPassword(password);
  };

  return (
    <div className="forgot-password">
      <div className="forgot-password__modal">
        <div className="forgot-password__header">
          <h2>Reset Your Password</h2>
          <button
            className="forgot-password__close"
            onClick={onCancel}
            type="button"
          >
            ✕
          </button>
        </div>

        {step === "request" && (
          <form onSubmit={handleRequestReset} className="forgot-password__form">
            <div className="form-group">
              <label htmlFor="emailOrPhone">Email or Phone Number</label>
              <input
                id="emailOrPhone"
                type="text"
                placeholder="Enter your email or phone number"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                disabled={loading}
              />
            </div>

            <p className="forgot-password__note">
              Note: You can only request a password reset once per day.
            </p>

            {error && <div className="error-message">{error}</div>}
            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            <button
              type="submit"
              className="forgot-password__submit"
              disabled={loading}
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>

            <button
              type="button"
              className="forgot-password__cancel"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
          </form>
        )}

        {step === "verify" && (
          <form onSubmit={handleResetPassword} className="forgot-password__form">
            <div className="form-group">
              <label htmlFor="otp">OTP (6 digits)</label>
              <input
                id="otp"
                type="text"
                placeholder="Enter OTP from your email"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                disabled={loading}
                maxLength="6"
              />
            </div>

            <div className="form-group">
              <div className="form-group__header">
                <label htmlFor="newPassword">New Password</label>
                <button
                  type="button"
                  className="generate-password-btn"
                  onClick={generatePassword}
                  disabled={loading}
                >
                  Generate Password
                </button>
              </div>
              <div className="password-input__wrapper">
                <input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your new password (letters only)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <p className="forgot-password__note">
              Password must contain only uppercase and lowercase letters.
            </p>

            {error && <div className="error-message">{error}</div>}
            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            <button
              type="submit"
              className="forgot-password__submit"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            <button
              type="button"
              className="forgot-password__cancel"
              onClick={() => {
                setStep("request");
                setOtp("");
                setError(null);
              }}
              disabled={loading}
            >
              Back
            </button>
          </form>
        )}

        {step === "complete" && (
          <div className="forgot-password__success">
            <div className="success-icon">✓</div>
            <h3>Password Reset Successful</h3>
            <p>Your password has been reset. You can now log in with your new password.</p>
            <button
              type="button"
              className="forgot-password__close-btn"
              onClick={onSuccess}
            >
              Login
            </button>
          </div>
        )}
      </div>

      <div className="forgot-password__overlay" onClick={onCancel} />
    </div>
  );
};

export default ForgotPassword;
