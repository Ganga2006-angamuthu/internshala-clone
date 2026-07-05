const mongoose = require("mongoose");

const PasswordResetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  email: String,
  phone: String,
  resetToken: {
    type: String,
    required: true,
  },
  resetTokenExpiresAt: {
    type: Date,
    required: true,
  },
  lastResetRequestAt: Date,
  newPassword: String,
  status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: Date,
});

module.exports = mongoose.model("PasswordReset", PasswordResetSchema);
