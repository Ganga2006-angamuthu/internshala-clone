const express = require("express");
const router = express.Router();
const Internship = require("../Model/Internship");

// Get all internships
router.get("/", async (req, res) => {
  try {
    const internships = await Internship.find({});
    res.json({ success: true, internships });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create internship (for sandbox testing / admin management)
router.post("/", async (req, res) => {
  try {
    const internship = new Internship(req.body);
    await internship.save();
    res.json({ success: true, internship });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
