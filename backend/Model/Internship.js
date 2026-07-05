const mongoose = require("mongoose");

const InternshipSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  stipend: { type: Number, required: true },
  type: { type: String, default: "Full-time" },
  workFromHome: { type: Boolean, default: false },
  category: { type: String, required: true },
  description: { type: String, required: true },
  logo: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Internship", InternshipSchema);
