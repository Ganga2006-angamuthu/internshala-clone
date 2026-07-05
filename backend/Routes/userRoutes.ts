import { Router } from "express";
import { userStore } from "../db";

const router = Router();

// Retrieve user profile
router.get("/profile", (req, res) => {
  const email = (req.query.email as string) || "angamuthuganga0@gmail.com";
  const user = userStore.get(email.toLowerCase());

  if (!user) {
    return res.status(404).json({ success: false, error: "User profile not found." });
  }

  return res.json({ success: true, user });
});

// Update user profile
router.post("/profile", (req, res) => {
  const { email, phone, fullName, plan, resumeData } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required to update profile." });
  }

  const existingUser = userStore.get(email.toLowerCase());
  if (!existingUser) {
    return res.status(404).json({ success: false, error: "User profile not found." });
  }

  const updatedUser = {
    ...existingUser,
    phone: phone ?? existingUser.phone,
    fullName: fullName ?? existingUser.fullName,
    plan: plan ?? existingUser.plan,
    resumeData: resumeData !== undefined ? resumeData : existingUser.resumeData,
    resumeAttached: resumeData ? true : existingUser.resumeAttached
  };

  userStore.set(email.toLowerCase(), updatedUser);
  return res.json({ success: true, user: updatedUser });
});

// Increment or set user friends
router.post("/friends", (req, res) => {
  const { email, amount } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required." });
  }

  const user = userStore.get(email.toLowerCase());
  if (!user) {
    return res.status(404).json({ success: false, error: "User not found." });
  }

  user.friendsCount += amount ?? 1;
  userStore.set(email.toLowerCase(), user);

  return res.json({ success: true, friendsCount: user.friendsCount });
});

export default router;
