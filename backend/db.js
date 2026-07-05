const mongoose = require("mongoose");
require("dotenv").config();

const connect = async () => {
  const url = process.env.DATABASE_URL || "mongodb://localhost:27017/internshala-clone";
  try {
    // Note: mongoose 7/8 no longer require useNewUrlParser or useUnifiedTopology, but we can catch any connection issues
    await mongoose.connect(url);
    console.log("MongoDB connected successfully to:", url);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.log("Please ensure MongoDB is running or configure DATABASE_URL in your environment.");
  }
};

module.exports = { connect };
