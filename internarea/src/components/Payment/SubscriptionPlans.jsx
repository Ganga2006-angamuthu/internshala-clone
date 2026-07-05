import React, { useState, useEffect } from "react";
import axios from "axios";
import "./SubscriptionPlans.css";

const SubscriptionPlans = ({ userId, userEmail, onSubscriptionUpdate }) => {
  const [plans, setPlans] = useState({});
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentAllowed, setPaymentAllowed] = useState(false);
  const [timeUntilPayment, setTimeUntilPayment] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showPaymentWarning, setShowPaymentWarning] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchPlansAndSubscription();
    checkPaymentWindow();
  }, [userId]);

  const fetchPlansAndSubscription = async () => {
    try {
      setLoading(true);
      const [plansRes, subRes] = await Promise.all([
        axios.get(`${API_BASE}/payment/plans`),
        axios.get(`${API_BASE}/payment/subscription/${userId}`),
      ]);

      setPlans(plansRes.data.plans);
      setCurrentSubscription(subRes.data.subscription);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load subscription plans");
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentWindow = async () => {
    try {
      const res = await axios.get(`${API_BASE}/payment/payment-allowed`);
      setPaymentAllowed(res.data.allowed);
    } catch (err) {
      if (err.response?.status === 403) {
        setPaymentAllowed(false);
        setTimeUntilPayment(err.response.data.nextPaymentWindow);
      }
    }
  };

  const handleUpgradePlan = (planName) => {
    if (!paymentAllowed) {
      setShowPaymentWarning(true);
      return;
    }

    setSelectedPlan(planName);
    // In a real app, this would open a Razorpay checkout
    initiatePayment(planName);
  };

  const initiatePayment = (planName) => {
    const plan = plans[planName];
    if (!plan || plan.price === 0) {
      // Free plan, no payment needed
      completeSubscription(planName, 0);
      return;
    }

    // Show payment modal/redirect to Razorpay
    alert(
      `Payment for ${planName} (₹${plan.price}) would be processed via Razorpay in a real application.`
    );
    // In production: integrate Razorpay Checkout
  };

  const completeSubscription = async (planName, amount) => {
    try {
      const response = await axios.post(
        `${API_BASE}/payment/subscription/create-order`,
        {
          userId,
          planName,
          userEmail,
        }
      );

      setCurrentSubscription({
        planName,
        price: amount,
        applicationsPerMonth: plans[planName].applicationsPerMonth,
      });

      onSubscriptionUpdate?.(response.data);
      setSelectedPlan(null);
    } catch (err) {
      setError("Failed to update subscription");
    }
  };

  if (loading) {
    return <div className="subscription-plans__loading">Loading plans...</div>;
  }

  const planEntries = Object.entries(plans || {});

  return (
    <div className="subscription-plans">
      <div className="subscription-plans__header">
        <h2>Internship Application Plans</h2>
        <p>Choose a plan that fits your needs and apply to more internships</p>
      </div>

      {showPaymentWarning && !paymentAllowed && (
        <div className="payment-warning">
          <div className="warning-icon">🕐</div>
          <h3>Payment Window Closed</h3>
          <p>
            Payments are only allowed between 10:00 AM and 11:00 AM IST. Please
            try again during the payment window.
          </p>
          {timeUntilPayment && (
            <p className="next-window">
              Next payment window: {new Date(timeUntilPayment).toLocaleString()}
            </p>
          )}
          <button
            className="warning-close"
            onClick={() => setShowPaymentWarning(false)}
          >
            Close
          </button>
        </div>
      )}

      <div className="subscription-plans__grid">
        {planEntries.map(([planName, plan]) => {
          const isCurrentPlan =
            currentSubscription?.planName === planName;
          const isFree = plan.price === 0;

          return (
            <div
              key={planName}
              className={`plan-card ${isCurrentPlan ? "plan-card--active" : ""}`}
            >
              <div className="plan-card__header">
                <h3 className="plan-card__name">{planName}</h3>
                {isCurrentPlan && (
                  <span className="plan-card__badge">Current Plan</span>
                )}
              </div>

              <div className="plan-card__price">
                <span className="currency">₹</span>
                <span className="amount">{plan.price}</span>
                {!isFree && <span className="period">/month</span>}
              </div>

              <div className="plan-card__features">
                <div className="feature">
                  <span className="feature__icon">✓</span>
                  <span className="feature__text">
                    {plan.applicationsPerMonth === 999
                      ? "Unlimited internship applications"
                      : `${plan.applicationsPerMonth} internship applications per month`}
                  </span>
                </div>
                <div className="feature">
                  <span className="feature__icon">✓</span>
                  <span className="feature__text">Access to Public Space</span>
                </div>
                <div className="feature">
                  <span className="feature__icon">✓</span>
                  <span className="feature__text">Resume builder access</span>
                </div>
                <div className="feature">
                  <span className="feature__icon">✓</span>
                  <span className="feature__text">Premium support</span>
                </div>
              </div>

              <button
                className={`plan-card__button ${
                  isCurrentPlan ? "plan-card__button--disabled" : ""
                }`}
                onClick={() => handleUpgradePlan(planName)}
                disabled={isCurrentPlan || selectedPlan === planName}
              >
                {isCurrentPlan
                  ? "Current Plan"
                  : isFree
                  ? "Get Started"
                  : `Upgrade to ${planName}`}
              </button>

              {planName === "Gold" && (
                <div className="plan-card__popular">
                  <span>Most Popular</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {currentSubscription && (
        <div className="subscription-info">
          <h3>Your Current Subscription</h3>
          <div className="subscription-details">
            <div className="detail">
              <span className="label">Plan:</span>
              <span className="value">{currentSubscription.planName}</span>
            </div>
            <div className="detail">
              <span className="label">Applications Available:</span>
              <span className="value">
                {currentSubscription.applicationsPerMonth === 999
                  ? "Unlimited"
                  : currentSubscription.applicationsPerMonth}
              </span>
            </div>
            <div className="detail">
              <span className="label">Monthly Cost:</span>
              <span className="value">₹{currentSubscription.price}</span>
            </div>
          </div>
        </div>
      )}

      <div className="subscription-plans__note">
        <p>
          <strong>Note:</strong> Monthly limits reset on the 1st of each month.
          Payments are processed through Razorpay and available between 10:00
          AM - 11:00 AM IST only.
        </p>
      </div>
    </div>
  );
};

export default SubscriptionPlans;
