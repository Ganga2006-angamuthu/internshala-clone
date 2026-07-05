import React, { useState, useEffect } from "react";
import axios from "axios";
import "./LoginHistory.css";

const LoginHistory = ({ userId }) => {
  const [loginHistory, setLoginHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchLoginHistory();
  }, [userId]);

  const fetchLoginHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE}/auth/login-history/${userId}`
      );
      setLoginHistory(response.data.loginHistory);
    } catch (err) {
      console.error("Error fetching login history:", err);
      setError("Failed to load login history");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "success":
        return <span className="status-badge status-badge--success">✓ Success</span>;
      case "verified":
        return <span className="status-badge status-badge--verified">✓ Verified</span>;
      case "pending":
        return <span className="status-badge status-badge--pending">⏱ Pending</span>;
      case "blocked":
        return <span className="status-badge status-badge--blocked">✕ Blocked</span>;
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  const getDeviceIcon = (deviceType) => {
    switch (deviceType) {
      case "mobile":
        return "📱";
      case "laptop":
        return "💻";
      case "desktop":
        return "🖥️";
      default:
        return "📱";
    }
  };

  return (
    <div className="login-history">
      <div className="login-history__header">
        <h3>Login History</h3>
        <button
          className="refresh-btn"
          onClick={fetchLoginHistory}
          disabled={loading}
        >
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div className="loading-state">Loading login history...</div>
      ) : error ? (
        <div className="error-state">{error}</div>
      ) : loginHistory.length === 0 ? (
        <div className="empty-state">No login history found.</div>
      ) : (
        <div className="login-history__list">
          {loginHistory.map((login) => (
            <div key={login._id} className="login-entry">
              <div className="login-entry__header">
                <div className="login-entry__device">
                  <span className="device-icon">
                    {getDeviceIcon(login.deviceType)}
                  </span>
                  <div className="device-info">
                    <p className="device-name">{login.browser}</p>
                    <p className="device-os">{login.os}</p>
                  </div>
                </div>
                {getStatusBadge(login.status)}
              </div>

              <div className="login-entry__details">
                <div className="detail">
                  <span className="detail__label">Device Type:</span>
                  <span className="detail__value">{login.deviceType}</span>
                </div>
                <div className="detail">
                  <span className="detail__label">IP Address:</span>
                  <span className="detail__value">{login.ipAddress}</span>
                </div>
                {login.location?.city && (
                  <div className="detail">
                    <span className="detail__label">Location:</span>
                    <span className="detail__value">
                      {login.location.city}, {login.location.country}
                    </span>
                  </div>
                )}
                <div className="detail">
                  <span className="detail__label">Attempted:</span>
                  <span className="detail__value">
                    {new Date(login.loginAttemptedAt).toLocaleString()}
                  </span>
                </div>
                {login.loginSuccessAt && (
                  <div className="detail">
                    <span className="detail__label">Success:</span>
                    <span className="detail__value">
                      {new Date(login.loginSuccessAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="login-history__note">
        <p>
          We track all logins to keep your account secure. If you see any
          suspicious activity, please change your password immediately.
        </p>
      </div>
    </div>
  );
};

export default LoginHistory;
