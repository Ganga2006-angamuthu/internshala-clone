const express = require("express");
const router = express.Router();
const Application = require("../Model/Application");

// Get all applications
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({});
    res.json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Submit a new application
router.post("/", async (req, res) => {
  try {
    const application = new Application(req.body);
    await application.save();
    res.json({ success: true, application });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
