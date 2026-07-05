const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  amount: Number,
  currency: {
    type: String,
    default: "INR",
  },
  paymentType: {
    type: String,
    enum: ["subscription", "resume"],
  },
  relatedId: mongoose.Schema.Types.ObjectId, // References Subscription or Resume
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  status: {
    type: String,
    enum: ["pending", "completed", "failed"],
    default: "pending",
  },
  invoiceUrl: String,
  invoiceNumber: String,
  paymentTime: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Payment", PaymentSchema);
