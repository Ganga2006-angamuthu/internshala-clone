import React, { useState, useEffect } from "react";
import axios from "axios";
import "./PaymentHistory.css";

const PaymentHistory = ({ userId }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all"); // all, subscription, resume

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchPaymentHistory();
  }, [userId]);

  const fetchPaymentHistory = async () => {
    try {
      setLoading(true);
      // In a real app, would fetch from payment history endpoint
      // For now, simulating data
      setPayments([
        {
          id: "1",
          type: "subscription",
          amount: 100,
          status: "completed",
          date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          description: "Bronze Plan Subscription",
          invoiceNumber: "INV-20240617001",
        },
        {
          id: "2",
          type: "resume",
          amount: 50,
          status: "completed",
          date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
          description: "Resume Generation",
          invoiceNumber: "RES-INV-20240610001",
        },
      ]);
    } catch (err) {
      console.error("Error fetching payment history:", err);
      setError("Failed to load payment history");
    } finally {
      setLoading(false);
    }
  };

  const filteredPayments = payments.filter(
    (p) => filter === "all" || p.type === filter
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return (
          <span className="status-badge status-badge--completed">
            ✓ Completed
          </span>
        );
      case "pending":
        return (
          <span className="status-badge status-badge--pending">
            ⏱ Pending
          </span>
        );
      case "failed":
        return (
          <span className="status-badge status-badge--failed">
            ✕ Failed
          </span>
        );
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  const getTypeIcon = (type) => {
    return type === "subscription" ? "💳" : "📄";
  };

  if (loading) {
    return <div className="payment-history__loading">Loading...</div>;
  }

  return (
    <div className="payment-history">
      <div className="payment-history__header">
        <h3>Payment History</h3>
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === "subscription" ? "active" : ""}`}
            onClick={() => setFilter("subscription")}
          >
            Subscriptions
          </button>
          <button
            className={`filter-btn ${filter === "resume" ? "active" : ""}`}
            onClick={() => setFilter("resume")}
          >
            Resumes
          </button>
        </div>
      </div>

      {error && <div className="payment-history__error">{error}</div>}

      <div className="payment-history__list">
        {filteredPayments.length === 0 ? (
          <div className="payment-history__empty">
            <p>No payment history found.</p>
          </div>
        ) : (
          filteredPayments.map((payment) => (
            <div key={payment.id} className="payment-item">
              <div className="payment-item__icon">
                {getTypeIcon(payment.type)}
              </div>

              <div className="payment-item__details">
                <p className="payment-item__description">
                  {payment.description}
                </p>
                <p className="payment-item__invoice">
                  Invoice: {payment.invoiceNumber}
                </p>
                <p className="payment-item__date">
                  {payment.date.toLocaleDateString()}
                </p>
              </div>

              <div className="payment-item__info">
                <div className="payment-item__amount">
                  <span className="currency">₹</span>
                  <span className="amount">{payment.amount}</span>
                </div>
                {getStatusBadge(payment.status)}
              </div>

              {payment.status === "completed" && (
                <button className="download-btn" title="Download Invoice">
                  📥
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div className="payment-history__summary">
        <h4>Summary</h4>
        <div className="summary-stats">
          <div className="summary-stat">
            <span className="label">Total Payments:</span>
            <span className="value">₹{filteredPayments.reduce((sum, p) => sum + p.amount, 0)}</span>
          </div>
          <div className="summary-stat">
            <span className="label">Transactions:</span>
            <span className="value">{filteredPayments.length}</span>
          </div>
          <div className="summary-stat">
            <span className="label">Successful:</span>
            <span className="value">
              {filteredPayments.filter((p) => p.status === "completed").length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;
