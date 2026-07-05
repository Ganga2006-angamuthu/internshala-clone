const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  experience: { type: String, required: true },
  type: { type: String, default: "Full-time" },
  salary: { type: Number, required: true }, // in LPA
  workFromHome: { type: Boolean, default: false },
  category: { type: String, required: true },
  description: { type: String, required: true },
  logo: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Job", JobSchema);
