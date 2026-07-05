const express = require("express");
const router = express.Router();
const admin = require("./admin");
const intern = require("./internship");
const job = require("./job");
const application = require("./application");
const auth = require("./auth");
const social = require("./social");
const payment = require("./payment");
const resume = require("./resume");

router.use("/admin", admin);
router.use("/internship", intern);
router.use("/job", job);
router.use("/application", application);
router.use("/auth", auth);
router.use("/social", social);
router.use("/payment", payment);
router.use("/resume", resume);

module.exports = router;
