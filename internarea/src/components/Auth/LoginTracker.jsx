import React, { useState } from "react";
import axios from "axios";
import "./LoginTracker.css";

const LoginTracker = ({ userId, onLoginSuccess }) => {
  const [requiresOTP, setRequiresOTP] = useState(false);
  const [loginHistoryId, setLoginHistoryId] = useState(null);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState(null);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  const trackLogin = async (userEmail) => {
    try {
      setLoading(true);
      setError(null);

      const userAgent = navigator.userAgent;
      const ipAddress = await fetch("https://api.ipify.org?format=json")
        .then((res) => res.json())
        .then((data) => data.ip)
        .catch(() => "Unknown");

      const response = await axios.post(
        `${API_BASE}/auth/track-login`,
        {
          userId,
          userAgent,
          ipAddress,
          email: userEmail,
        }
      );

      if (response.data.requiresOTP) {
        setRequiresOTP(true);
        setLoginHistoryId(response.data.loginHistoryId);
        setDeviceInfo({
          message: "Chrome browser detected. Please verify with OTP.",
        });
      } else {
        // Login successful without OTP
        onLoginSuccess?.({
          loginHistoryId: response.data.loginHistoryId,
          verified: true,
        });
      }
    } catch (err) {
      const message = err.response?.data?.message || "Login tracking failed";
      setError(message);
      if (err.response?.status === 403) {
        // Mobile login outside allowed hours
        setDeviceInfo({
          message: err.response.data.message,
          deviceType: err.response.data.deviceType,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async (e) => {
    e.preventDefault();
    setError(null);

    if (!otp.trim()) {
      setError("Please enter the OTP");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/auth/verify-login-otp`, {
        loginHistoryId,
        otp,
      });

      onLoginSuccess?.({
        loginHistoryId: response.data.loginHistoryId,
        verified: true,
      });
    } catch (err) {
      const message = err.response?.data?.message || "Failed to verify OTP";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-tracker">
      {requiresOTP ? (
        <form onSubmit={verifyOTP} className="otp-form">
          <h3>Verify Your Login</h3>
          <p>
            Chrome browser detected. Please enter the OTP sent to your registered email.
          </p>

          <div className="form-group">
            <label htmlFor="otp">One-Time Password (OTP)</label>
            <input
              id="otp"
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              disabled={loading}
              maxLength="6"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="otp-form__submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      ) : deviceInfo?.deviceType === "mobile" ? (
        <div className="device-restriction">
          <div className="restriction-icon">🔒</div>
          <h3>Access Restricted</h3>
          <p>{deviceInfo.message}</p>
          <p className="restriction-note">
            Mobile devices can only access between 10:00 AM and 1:00 PM IST.
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default LoginTracker;
