import { Router } from "express";
import { generateResumePdf } from "../utils/pdfService";

const router = Router();

router.post("/pdf", (req, res) => {
  try {
    const { name, qualifications, experience, personalInfo } = req.body;
    if (!name) {
      return res.status(400).send("Name is required to generate a resume PDF");
    }

    generateResumePdf(res, name, qualifications, experience, personalInfo);
  } catch (error: any) {
    console.error("Error generating CV PDF:", error);
    return res.status(500).send("Error generating PDF: " + error.message);
  }
});

export default router;
