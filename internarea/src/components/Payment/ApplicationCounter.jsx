import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ApplicationCounter.css";

const ApplicationCounter = ({ userId }) => {
  const [applicationInfo, setApplicationInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchApplicationStatus();
  }, [userId]);

  const fetchApplicationStatus = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE}/payment/subscription/${userId}/applications-remaining`
      );
      setApplicationInfo(response.data);
    } catch (err) {
      console.error("Error fetching application status:", err);
      setError("Failed to load application status");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="app-counter__loading">Loading...</div>;
  }

  if (error) {
    return <div className="app-counter__error">{error}</div>;
  }

  if (!applicationInfo) {
    return null;
  }

  const percentage =
    applicationInfo.applicationsRemaining === "unlimited"
      ? 100
      : (applicationInfo.applicationsUsed /
          applicationInfo.applicationsPerMonth) *
        100;

  return (
    <div className="app-counter">
      <div className="app-counter__header">
        <h3>Monthly Application Quota</h3>
        <span className="app-counter__plan">{applicationInfo.planName}</span>
      </div>

      <div className="app-counter__stats">
        <div className="stat">
          <span className="stat__label">Used:</span>
          <span className="stat__value">{applicationInfo.applicationsUsed}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Limit:</span>
          <span className="stat__value">
            {applicationInfo.applicationsPerMonth === 999
              ? "∞"
              : applicationInfo.applicationsPerMonth}
          </span>
        </div>
        <div className="stat">
          <span className="stat__label">Remaining:</span>
          <span className="stat__value">
            {applicationInfo.applicationsRemaining === "unlimited"
              ? "∞"
              : applicationInfo.applicationsRemaining}
          </span>
        </div>
      </div>

      {applicationInfo.applicationsRemaining !== "unlimited" && (
        <div className="progress-bar">
          <div
            className="progress-bar__fill"
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      )}

      <div className="app-counter__reset-date">
        <p>
          Monthly reset: {new Date(applicationInfo.monthlyResetDate).toLocaleDateString()}
        </p>
      </div>

      {applicationInfo.applicationsRemaining === 0 && (
        <div className="app-counter__upgrade-prompt">
          <p>You&apos;ve used all your applications for this month.</p>
          <p>Upgrade your plan to apply to more internships!</p>
        </div>
      )}
    </div>
  );
};

export default ApplicationCounter;
