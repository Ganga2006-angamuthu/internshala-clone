const express = require("express");
const router = express.Router();

router.get("/status", (req, res) => {
  res.json({
    success: true,
    message: "Admin operations portal online",
    version: "1.0.0",
    uptime: process.uptime(),
  });
});

module.exports = router;
