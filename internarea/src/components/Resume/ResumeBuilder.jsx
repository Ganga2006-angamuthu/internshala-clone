import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ResumeBuilder.css";
import ResumeForm from "./ResumeForm";
import ResumePreview from "./ResumePreview";

const ResumeBuilder = ({ userId, userEmail }) => {
  const [step, setStep] = useState("check"); // check, form, payment, complete
  const [resumeData, setResumeData] = useState(null);
  const [existingResume, setExistingResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [otp, setOtp] = useState("");
  const [showOTPVerification, setShowOTPVerification] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const RESUME_COST = 50;

  useEffect(() => {
    checkPremiumStatus();
    checkExistingResume();
  }, [userId]);

  const checkPremiumStatus = async () => {
    try {
      const response = await axios.get(
        `${API_BASE}/payment/subscription/${userId}`
      );
      const isPremiumPlan =
        response.data.subscription &&
        response.data.subscription.planName !== "Free";
      setIsPremium(isPremiumPlan);
    } catch (err) {
      console.error("Error checking premium status:", err);
    }
  };

  const checkExistingResume = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/resume/resume/user/${userId}`);
      if (response.data.resume) {
        setExistingResume(response.data.resume);
        setStep("complete");
      } else {
        setStep("form");
      }
    } catch (err) {
      // No existing resume, proceed to form
      setStep("form");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      setLoading(true);
      const response = await axios.post(`${API_BASE}/resume/resume/save`, {
        userId,
        ...formData,
      });

      setResumeData(response.data.resume);
      setStep("payment");
    } catch (err) {
      console.error("Error saving resume:", err);
      setError("Failed to save resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const requestOTP = async () => {
    try {
      setOtpLoading(true);
      const response = await axios.post(`${API_BASE}/resume/resume/request`, {
        userId,
        email: userEmail,
      });
      setShowOTPVerification(true);
      setError(null);
    } catch (err) {
      const message = err.response?.data?.message || "Failed to request OTP";
      setError(message);
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyOTPAndProceedToPayment = async () => {
    if (!otp.trim()) {
      setError("Please enter the OTP");
      return;
    }

    try {
      setOtpLoading(true);
      // In a real app, verify OTP with backend
      // For now, simulate verification
      setShowOTPVerification(false);
      setOtp("");
      proceedToPayment();
    } catch (err) {
      setError("Failed to verify OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const proceedToPayment = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE}/resume/resume/create-payment-order`,
        {
          resumeId: resumeData._id,
          userEmail,
        }
      );

      // In a real app, this would open Razorpay checkout
      alert(
        `Payment of ₹${RESUME_COST} would be processed via Razorpay in a real application.`
      );
      // Simulate successful payment
      simulatePaymentSuccess(response.data.resumeId);
    } catch (err) {
      setError("Failed to create payment order");
    } finally {
      setLoading(false);
    }
  };

  const simulatePaymentSuccess = async (resumeId) => {
    try {
      const response = await axios.post(
        `${API_BASE}/resume/resume/verify-payment`,
        {
          resumeId,
          razorpayOrderId: `order_${Date.now()}`,
          razorpayPaymentId: `pay_${Date.now()}`,
          razorpaySignature: "mock_signature",
          userEmail,
        }
      );

      setExistingResume(response.data.resume);
      setStep("complete");
    } catch (err) {
      console.error("Error processing payment:", err);
      setError("Payment processing failed");
    }
  };

  if (loading && step === "check") {
    return (
      <div className="resume-builder__loading">
        <p>Loading resume builder...</p>
      </div>
    );
  }

  if (!isPremium && step !== "complete") {
    return (
      <div className="resume-builder">
        <div className="premium-required">
          <div className="premium-icon">🔒</div>
          <h2>Premium Feature</h2>
          <p>Resume builder is only available for premium plan subscribers.</p>
          <p className="cost">Cost: ₹{RESUME_COST} per resume</p>
          <button
            className="upgrade-btn"
            onClick={() => window.location.href = "/subscriptions"}
          >
            Upgrade to Premium
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="resume-builder">
      <div className="resume-builder__header">
        <h1>Resume Builder</h1>
        <p>Create a professional resume for your internship applications</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {step === "form" && (
        <ResumeForm onSubmit={handleFormSubmit} isLoading={loading} />
      )}

      {step === "payment" && (
        <div className="payment-section">
          <div className="payment-header">
            <h2>Review Your Resume</h2>
            <p>Please verify your resume details before proceeding to payment.</p>
          </div>

          <div className="resume-preview-container">
            <ResumePreview data={resumeData} />
          </div>

          <div className="payment-details">
            <div className="detail">
              <span className="label">Resume Fee:</span>
              <span className="value">₹{RESUME_COST}</span>
            </div>
          </div>

          {!showOTPVerification ? (
            <button
              className="payment-btn"
              onClick={requestOTP}
              disabled={otpLoading}
            >
              {otpLoading ? "Sending OTP..." : "Proceed to Payment"}
            </button>
          ) : (
            <div className="otp-verification">
              <label htmlFor="otp">Enter OTP from your email:</label>
              <div className="otp-input-group">
                <input
                  id="otp"
                  type="text"
                  placeholder="6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  disabled={otpLoading}
                  maxLength="6"
                />
                <button
                  onClick={verifyOTPAndProceedToPayment}
                  disabled={otpLoading}
                  className="verify-btn"
                >
                  {otpLoading ? "Verifying..." : "Verify & Pay"}
                </button>
              </div>
            </div>
          )}

          <button
            className="back-btn"
            onClick={() => setStep("form")}
            disabled={loading || otpLoading}
          >
            Back to Edit
          </button>
        </div>
      )}

      {step === "complete" && existingResume && (
        <div className="completion-section">
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h2>Resume Created Successfully!</h2>
            <p>Your resume is ready to use for internship applications.</p>
          </div>

          <div className="resume-preview-container">
            <ResumePreview data={existingResume} />
          </div>

          <div className="action-buttons">
            <a
              href={`${API_BASE}/resume/resume/${existingResume._id}/download`}
              download
              className="download-btn"
            >
              📥 Download PDF
            </a>
            <button
              className="new-resume-btn"
              onClick={() => {
                setExistingResume(null);
                setResumeData(null);
                setStep("form");
              }}
            >
              Create New Resume
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeBuilder;
