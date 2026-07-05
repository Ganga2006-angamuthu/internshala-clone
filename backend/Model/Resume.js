const mongoose = require("mongoose");

const ResumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  fullName: String,
  email: String,
  phone: String,
  photo: Buffer, // Store photo as binary
  photoFilename: String,
  personalInfo: {
    dateOfBirth: String,
    address: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
  },
  qualifications: [
    {
      degree: String,
      field: String,
      institution: String,
      year: String,
      percentage: String,
    },
  ],
  experience: [
    {
      jobTitle: String,
      company: String,
      duration: String,
      description: String,
    },
  ],
  skills: [String],
  resumePdf: Buffer, // Generated PDF
  resumeFilename: String,
  paymentStatus: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending",
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Resume", ResumeSchema);
