import { Router } from "express";
import { internshipStore, applicationStore, userStore } from "../db";

const router = Router();

// Retrieve all internships
router.get("/", (req, res) => {
  const list = Array.from(internshipStore.values());
  return res.json({ success: true, internships: list });
});

// Retrieve single internship
router.get("/:id", (req, res) => {
  const item = internshipStore.get(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, error: "Internship not found." });
  }
  return res.json({ success: true, internship: item });
});

// Apply for an internship
router.post("/apply", (req, res) => {
  const { email, internshipId } = req.body;
  if (!email || !internshipId) {
    return res.status(400).json({ success: false, error: "Email and Internship ID are required." });
  }

  const user = userStore.get(email.toLowerCase());
  if (!user) {
    return res.status(404).json({ success: false, error: "User not found." });
  }

  const internship = internshipStore.get(internshipId);
  if (!internship) {
    return res.status(404).json({ success: false, error: "Internship opportunity not found." });
  }

  // Create an application record
  const applicationId = `app_${Date.now()}`;
  applicationStore.set(applicationId, {
    id: applicationId,
    userEmail: email.toLowerCase(),
    opportunityId: internshipId,
    opportunityType: "internship",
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
