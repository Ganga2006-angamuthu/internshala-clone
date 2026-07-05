import React, { useState, useEffect } from "react";
import axios from "axios";
import "./LoginHistory.css";

const LoginHistory = ({ userId }) => {
  const [loginHistory, setLoginHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all"); // all, successful, failed
  const [showCurrentDevices, setShowCurrentDevices] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchLoginHistory();
  }, [userId]);

  const fetchLoginHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE}/user/login-history/${userId}`
      );
      setLoginHistory(response.data.loginHistory || []);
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
        return (
          <span className="status-badge status-badge--success">
            ✓ Success
          </span>
        );
      case "failed":
        return (
          <span className="status-badge status-badge--failed">
            ✕ Failed
          </span>
        );
      case "suspicious":
        return (
          <span className="status-badge status-badge--suspicious">
            ⚠ Suspicious
          </span>
        );
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  const getDeviceIcon = (deviceType) => {
    switch (deviceType?.toLowerCase()) {
      case "mobile":
        return "📱";
      case "tablet":
        return "📲";
      case "desktop":
        return "💻";
      default:
        return "🖥";
    }
  };

  const handleRevokeSession = async (sessionId) => {
    try {
      await axios.post(
        `${API_BASE}/user/revoke-session`,
        {
          userId,
          sessionId,
        }
      );
      fetchLoginHistory();
    } catch (err) {
      setError("Failed to revoke session");
    }
  };

  const filteredHistory = loginHistory.filter(
    (entry) => filter === "all" || entry.status === filter
  );

  if (loading) {
    return <div className="login-history__loading">Loading...</div>;
  }

  // Current active sessions (latest successful logins)
  const activeSessions = loginHistory
    .filter((entry) => entry.status === "success")
    .slice(0, 3);

  return (
    <div className="login-history">
      <div className="login-history__header">
        <h3>Login Activity</h3>
        <div className="header-actions">
          <button
            className="action-btn"
            onClick={() => setShowCurrentDevices(!showCurrentDevices)}
          >
            {showCurrentDevices ? "Hide" : "Show"} Active Devices
          </button>
        </div>
      </div>

      {error && <div className="login-history__error">{error}</div>}

      {showCurrentDevices && activeSessions.length > 0 && (
        <div className="active-sessions">
          <h4>🔐 Currently Active Devices</h4>
          <div className="sessions-grid">
            {activeSessions.map((session, index) => (
              <div key={index} className="session-card">
                <div className="session-icon">
                  {getDeviceIcon(session.deviceType)}
                </div>
                <div className="session-info">
                  <p className="device-name">
                    {session.deviceName || "Unknown Device"}
                  </p>
                  <p className="location">{session.location || "Location Unknown"}</p>
                  <p className="timestamp">
                    Last active: {new Date(session.timestamp).toLocaleString()}
                  </p>
                </div>
                {index > 0 && (
                  <button
                    className="revoke-btn"
                    onClick={() => handleRevokeSession(session.sessionId)}
                    title="Revoke this session"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="login-history__controls">
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === "success" ? "active" : ""}`}
            onClick={() => setFilter("success")}
          >
            Successful
          </button>
          <button
            className={`filter-btn ${filter === "failed" ? "active" : ""}`}
            onClick={() => setFilter("failed")}
          >
            Failed
          </button>
          <button
            className={`filter-btn ${filter === "suspicious" ? "active" : ""}`}
            onClick={() => setFilter("suspicious")}
          >
            Suspicious
          </button>
        </div>
      </div>

      <div className="login-history__list">
        {filteredHistory.length === 0 ? (
          <div className="login-history__empty">
            <p>No login activity found.</p>
          </div>
        ) : (
          filteredHistory.map((entry, index) => (
            <div key={index} className="login-item">
              <div className="login-item__device">
                <span className="device-icon">
                  {getDeviceIcon(entry.deviceType)}
                </span>
                <span className="device-type">{entry.deviceType}</span>
              </div>

              <div className="login-item__details">
                <p className="device-name">{entry.deviceName}</p>
                <p className="ip-address">IP: {entry.ipAddress}</p>
                <p className="location">📍 {entry.location}</p>
              </div>

              <div className="login-item__info">
                <div className="timestamp">
                  {new Date(entry.timestamp).toLocaleString()}
                </div>
                {getStatusBadge(entry.status)}
              </div>

              {entry.failureReason && (
                <div className="failure-reason">
                  Reason: {entry.failureReason}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="login-history__summary">
        <h4>Summary</h4>
        <div className="summary-stats">
          <div className="summary-stat">
            <span className="label">Total Logins:</span>
            <span className="value">{loginHistory.length}</span>
          </div>
          <div className="summary-stat">
            <span className="label">Successful:</span>
            <span className="value">
              {loginHistory.filter((l) => l.status === "success").length}
            </span>
          </div>
          <div className="summary-stat">
            <span className="label">Failed:</span>
            <span className="value">
              {loginHistory.filter((l) => l.status === "failed").length}
            </span>
          </div>
          {loginHistory.some((l) => l.status === "suspicious") && (
            <div className="summary-stat">
              <span className="label">Suspicious:</span>
              <span className="value">
                {loginHistory.filter((l) => l.status === "suspicious").length}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="login-history__security-tip">
        <p>
          💡 <strong>Security Tip:</strong> Regularly review your login activity.
          If you see any unrecognized logins, please change your password immediately
          or contact support.
        </p>
      </div>
    </div>
  );
};

export default LoginHistory;
