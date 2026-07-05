const mongoose = require("mongoose");

const LoginHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  browser: String, // e.g., "Chrome", "Firefox", "Safari"
  os: String, // e.g., "Windows 10", "macOS", "Ubuntu"
  deviceType: {
    type: String,
    enum: ["desktop", "laptop", "mobile"],
  },
  ipAddress: String,
  location: {
    country: String,
    city: String,
    latitude: Number,
    longitude: Number,
  },
  otpVerified: {
    type: Boolean,
    default: false,
  },
  otpToken: String,
  otpExpiresAt: Date,
  loginAttemptedAt: {
    type: Date,
    default: Date.now,
  },
  loginSuccessAt: Date,
  status: {
    type: String,
    enum: ["pending", "verified", "blocked", "success"],
    default: "pending",
  },
});

module.exports = mongoose.model("LoginHistory", LoginHistorySchema);
