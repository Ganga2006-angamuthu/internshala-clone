import { Router } from "express";
import { jobStore, applicationStore, userStore } from "../db";

const router = Router();

// Retrieve all jobs
router.get("/", (req, res) => {
  const list = Array.from(jobStore.values());
  return res.json({ success: true, jobs: list });
});

// Retrieve single job
router.get("/:id", (req, res) => {
  const item = jobStore.get(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, error: "Job opportunity not found." });
  }
  return res.json({ success: true, job: item });
});

// Apply for a job
router.post("/apply", (req, res) => {
  const { email, jobId } = req.body;
  if (!email || !jobId) {
    return res.status(400).json({ success: false, error: "Email and Job ID are required." });
  }

  const user = userStore.get(email.toLowerCase());
  if (!user) {
    return res.status(404).json({ success: false, error: "User profile not found." });
  }

  const job = jobStore.get(jobId);
  if (!job) {
    return res.status(404).json({ success: false, error: "Job opportunity not found." });
  }

  // Create an application record
  const applicationId = `app_${Date.now()}`;
  applicationStore.set(applicationId, {
    id: applicationId,
    userEmail: email.toLowerCase(),
    opportunityId: jobId,
    opportunityType: "job",
    status: "applied",
    createdAt: new Date().toISOString()
  });

  user.applicationsCountThisMonth += 1;
  userStore.set(email.toLowerCase(), user);

  return res.json({
    success: true,
    message: "Application submitted successfully!",
    applicationsCountThisMonth: user.applicationsCountThisMonth
  });
});

export default router;
