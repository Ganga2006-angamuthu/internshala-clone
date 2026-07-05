import PDFDocument from "pdfkit";
import { Response } from "express";

export function generateResumePdf(res: Response, name: string, qualifications: string, experience: string, personalInfo: string) {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 50, bottom: 50, left: 50, right: 50 }
  });

  // Set headers for file download
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=Resume_${name.replace(/\s+/g, "_")}.pdf`);

  doc.pipe(res);

  // --- STYLING CONSTANTS ---
  const primaryColor = "#1e3a8a"; // Deep Blue
  const secondaryColor = "#475569"; // Slate Gray
  const darkColor = "#0f172a"; // Almost Black
  const lightGray = "#f1f5f9"; // Soft Background
  const accentBorder = "#cbd5e1"; // Slate Border

  // --- DESIGN HEADER & ACCENTS ---
  // Left vertical accent stripe
  doc.rect(0, 0, 15, 842).fill(primaryColor);

  // --- HEADER SECTION ---
  doc.fillColor(primaryColor);
  doc.fontSize(24).font("Helvetica-Bold").text(name.toUpperCase(), 50, 55);
  doc.moveDown(0.2);
  
  doc.fillColor(secondaryColor);
  doc.fontSize(11).font("Helvetica-Oblique").text("PREMIUM VERIFIED CURRICULUM VITAE", 50, doc.y);
  doc.moveDown(1.2);

  // Section divider
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(accentBorder).lineWidth(1.5).stroke();
  doc.moveDown(1.5);

  // --- SECTION 1: PROFESSIONAL SUMMARY ---
  doc.fillColor(primaryColor);
  doc.fontSize(13).font("Helvetica-Bold").text("PROFESSIONAL STATEMENT", 50, doc.y);
  doc.moveDown(0.4);

  // Soft backing card for Professional Statement
  const summaryY = doc.y;
  const statementText = personalInfo || "No professional statement provided.";
  
  // Calculate text height
  const summaryHeight = doc.heightOfString(statementText, { width: 495, align: "justify", lineGap: 3 });
  doc.rect(45, summaryY - 4, 505, summaryHeight + 12).fill(lightGray);
  
  // Add Text on top of rect
  doc.fillColor(darkColor);
  doc.fontSize(10).font("Helvetica").text(statementText, 55, summaryY + 2, {
    width: 485,
    align: "justify",
    lineGap: 3
  });
  doc.moveDown(2);

  // --- SECTION 2: QUALIFICATIONS ---
  doc.fillColor(primaryColor);
  doc.fontSize(13).font("Helvetica-Bold").text("ACADEMIC QUALIFICATIONS", 50, doc.y);
  doc.moveDown(0.5);

  doc.fillColor(darkColor);
  doc.fontSize(10).font("Helvetica").text(qualifications || "No academic qualifications listed.", 50, doc.y, {
    width: 495,
    lineGap: 4
  });
  doc.moveDown(1.8);

  // --- SECTION 3: WORK EXPERIENCE ---
  doc.fillColor(primaryColor);
  doc.fontSize(13).font("Helvetica-Bold").text("PROFESSIONAL EXPERIENCE", 50, doc.y);
  doc.moveDown(0.5);

  doc.fillColor(darkColor);
  doc.fontSize(10).font("Helvetica").text(experience || "No work experience listed.", 50, doc.y, {
    width: 495,
    lineGap: 4
  });
  doc.moveDown(2.5);

  // --- ELEGANT CERTIFICATE WATERMARK / SEAL ---
  const currentY = doc.y;
  if (currentY < 700) {
    doc.rect(50, 705, 495, 45).fill("#eff6ff");
    doc.rect(50, 705, 495, 45).strokeColor("#93c5fd").lineWidth(1).stroke();
    
    doc.fillColor("#1e40af").fontSize(9).font("Helvetica-Bold").text("INTERNSYNC AUTHENTIC CV CERTIFICATION", 65, 713);
    doc.fillColor("#475569").fontSize(8).font("Helvetica").text("This document is verified and directly connected to the Intern Area recruitment ecosystem.", 65, 725);
    doc.fontSize(12).text("✓", 510, 718);
  }

  // --- FOOTER LINE ---
  doc.moveTo(50, 775).lineTo(545, 775).strokeColor("#cbd5e1").lineWidth(0.8).stroke();
  doc.fillColor("#94a3b8").fontSize(8).font("Helvetica").text("Generated via PDFKit Premium Resume Engine • Intern Area. All Rights Reserved.", 50, 785, {
    align: "center"
  });

  doc.end();
}
