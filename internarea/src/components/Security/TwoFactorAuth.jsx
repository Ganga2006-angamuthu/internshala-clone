import React, { useState } from "react";
import axios from "axios";
import "./TwoFactorAuth.css";

const TwoFactorAuth = ({ userId, userEmail, onStatusChange }) => {
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [step, setStep] = useState("info"); // info, setup, verify, complete
  const [otpCode, setOtpCode] = useState("");
  const [backupCodes, setBackupCodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savedBackupCodes, setSavedBackupCodes] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  const initiate2FA = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE}/user/2fa/initiate`,
        { userId }
      );

      setQrCode(response.data.qrCode);
      setBackupCodes(response.data.backupCodes);
      setStep("setup");
    } catch (err) {
      setError("Failed to initiate 2FA setup");
    } finally {
      setLoading(false);
    }
  };

  const verify2FA = async () => {
    if (!otpCode || otpCode.length !== 6) {
      setError("Please enter a valid 6-digit code");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE}/user/2fa/verify`,
        {
          userId,
          otpCode,
        }
      );

      setIs2FAEnabled(true);
      setStep("complete");
      onStatusChange?.(true);
    } catch (err) {
      setError("Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const disable2FA = async () => {
    if (!window.confirm("Are you sure you want to disable 2FA?")) {
      return;
    }

    try {
      setLoading(true);
      await axios.post(
        `${API_BASE}/user/2fa/disable`,
        { userId }
      );

      setIs2FAEnabled(false);
      setStep("info");
      setOtpCode("");
      onStatusChange?.(false);
    } catch (err) {
      setError("Failed to disable 2FA");
    } finally {
      setLoading(false);
    }
  };

  const downloadBackupCodes = () => {
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," +
        encodeURIComponent(backupCodes.join("\n"))
    );
    element.setAttribute("download", "backup-codes.txt");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="two-factor-auth">
      <div className="tfa-header">
        <h3>Two-Factor Authentication (2FA)</h3>
        {is2FAEnabled && (
          <span className="status-badge status-badge--enabled">
            ✓ Enabled
          </span>
        )}
      </div>

      {error && <div className="tfa-error">{error}</div>}

      {is2FAEnabled && step === "info" ? (
        <div className="tfa-enabled">
          <div className="status-message">
            <div className="icon">🔐</div>
            <p>Two-factor authentication is currently enabled for your account.</p>
          </div>

          <div className="tfa-info-box">
            <h4>What is 2FA?</h4>
            <p>
              Two-factor authentication adds an extra layer of security by
              requiring both your password and a code from an authentication app.
            </p>
          </div>

          <div className="tfa-actions">
            <button
              className="disable-btn"
              onClick={disable2FA}
              disabled={loading}
            >
              {loading ? "Disabling..." : "Disable 2FA"}
            </button>
          </div>
        </div>
      ) : !is2FAEnabled && step === "info" ? (
        <div className="tfa-disabled">
          <div className="info-box">
            <h4>Enhance Your Security</h4>
            <p>
              Enable two-factor authentication to protect your account from
              unauthorized access. You&apos;ll need an authenticator app like Google
              Authenticator, Microsoft Authenticator, or Authy.
            </p>

            <div className="benefits">
              <div className="benefit">
                <span className="icon">✓</span>
                <span>Extra layer of security</span>
              </div>
              <div className="benefit">
                <span className="icon">✓</span>
                <span>Prevent unauthorized access</span>
              </div>
              <div className="benefit">
                <span className="icon">✓</span>
                <span>Backup codes for account recovery</span>
              </div>
            </div>
          </div>

          <button
            className="setup-btn"
            onClick={initiate2FA}
            disabled={loading}
          >
            {loading ? "Setting up..." : "Setup 2FA"}
          </button>
        </div>
      ) : step === "setup" ? (
        <div className="tfa-setup">
          <div className="setup-step">
            <h4>Step 1: Scan QR Code</h4>
            <p>
              Open your authenticator app and scan this QR code, or enter the
              code manually.
            </p>

            {qrCode && (
              <div className="qr-code-container">
                <img src={qrCode} alt="2FA QR Code" className="qr-code" />
              </div>
            )}

            <div className="manual-entry">
              <p className="label">Can&apos;t scan? Enter this code manually:</p>
              <code className="setup-code">2FA-SETUP-CODE-HERE</code>
            </div>
          </div>

          <div className="setup-step">
            <h4>Step 2: Enter Verification Code</h4>
            <p>Enter the 6-digit code from your authenticator app:</p>

            <div className="otp-input-group">
              <input
                type="text"
                maxLength="6"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                disabled={loading}
              />
            </div>

            <button
              className="verify-btn"
              onClick={verify2FA}
              disabled={loading || otpCode.length !== 6}
            >
              {loading ? "Verifying..." : "Verify"}
            </button>
          </div>

          <div className="backup-codes-info">
            <p>💾 Save your backup codes in a safe place for account recovery.</p>
          </div>
        </div>
      ) : step === "complete" ? (
        <div className="tfa-complete">
          <div className="success-message">
            <div className="icon">✓</div>
            <h4>2FA Setup Complete!</h4>
            <p>Your account is now protected with two-factor authentication.</p>
          </div>

          <div className="backup-codes-section">
            <h4>Save Your Backup Codes</h4>
            <p className="warning">
              ⚠ Save these codes in a safe place. You can use them to access
              your account if you lose your authenticator device.
            </p>

            <div className="backup-codes-list">
              {backupCodes.map((code, index) => (
                <code key={index} className="backup-code">
                  {code}
                </code>
              ))}
            </div>

            <div className="backup-actions">
              <button
                className="download-btn"
                onClick={downloadBackupCodes}
              >
                📥 Download Codes
              </button>
              <button
                className="confirm-btn"
                onClick={() => {
                  setSavedBackupCodes(true);
                  setStep("info");
                }}
              >
                ✓ I&apos;ve Saved Codes
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default TwoFactorAuth;
