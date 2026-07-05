const mongoose = require("mongoose");

const LanguageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  preferredLanguage: {
    type: String,
    enum: ["English", "Spanish", "Hindi", "Portuguese", "Chinese", "French"],
    default: "English",
  },
  frenchOtpToken: String,
  frenchOtpExpiresAt: Date,
  frenchOtpVerified: {
    type: Boolean,
    default: false,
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

module.exports = mongoose.model("Language", LanguageSchema);
