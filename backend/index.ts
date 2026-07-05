import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import paymentRoutes from "./Routes/paymentRoutes";
import otpRoutes from "./Routes/otpRoutes";
import resumeRoutes from "./Routes/resumeRoutes";
import userRoutes from "./Routes/userRoutes";
import internshipRoutes from "./Routes/internshipRoutes";
import jobRoutes from "./Routes/jobRoutes";
import postRoutes from "./Routes/postRoutes";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Global middleware
  app.use(express.json());

  // Mount modular route handlers
  app.use("/api/payments", paymentRoutes);
  app.use("/api/otp", otpRoutes);
  app.use("/api/resume", resumeRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/internships", internshipRoutes);
  app.use("/api/jobs", jobRoutes);
  app.use("/api/posts", postRoutes);

  // Vite development middleware or production static folder serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind server listener
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
