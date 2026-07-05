const express = require("express");
const router = express.Router();
const Job = require("../Model/Job");

// Get all jobs
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find({});
    res.json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create job (for sandbox testing / admin management)
router.post("/", async (req, res) => {
  try {
    const job = new Job(req.body);
    await job.save();
    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
