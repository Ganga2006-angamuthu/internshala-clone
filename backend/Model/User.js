const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: false, // optional for OAuth or custom simulator login
  },
  friendsCount: {
    type: Number,
    default: 0,
  },
  plan: {
    type: String,
    enum: ["Free", "Bronze", "Silver", "Gold"],
    default: "Free",
  },
  applicationsCountThisMonth: {
    type: Number,
    default: 0,
  },
  resumeAttached: {
    type: Boolean,
    default: false,
  },
  resumeData: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  resetPasswordRequestsToday: {
    type: Number,
    default: 0,
  },
  lastResetPasswordDate: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("User", UserSchema);
