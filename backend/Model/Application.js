const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  opportunityId: { type: mongoose.Schema.Types.ObjectId, required: true },
  opportunityType: { type: String, enum: ["internship", "job"], required: true },
  status: { type: String, enum: ["applied", "shortlisted", "rejected"], default: "applied" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Application", ApplicationSchema);
