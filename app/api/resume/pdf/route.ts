import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const { name, email, phone, qualifications, experience, personalInfo } = data;

    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));

    // Construct PDF Document
    doc.fillColor("#1E293B").fontSize(24).text(name || "Applicant Name", { align: "center" });
    doc.fillColor("#64748B").fontSize(11).text(`${email || ""}  |  ${phone || ""}`, { align: "center" });
    doc.moveDown(1.5);

    // Profile summary
    if (personalInfo) {
      doc.fillColor("#0F172A").fontSize(14).text("Personal Summary", { underline: true });
      doc.moveDown(0.5);
      doc.fillColor("#334155").fontSize(10).text(personalInfo, { align: "justify", lineGap: 4 });
      doc.moveDown(1.5);
    }

    // Qualifications
    if (qualifications) {
      doc.fillColor("#0F172A").fontSize(14).text("Academic Qualifications", { underline: true });
      doc.moveDown(0.5);
      doc.fillColor("#334155").fontSize(10).text(qualifications, { align: "left", lineGap: 4 });
      doc.moveDown(1.5);
    }

    // Experience
    if (experience) {
      doc.fillColor("#0F172A").fontSize(14).text("Professional Experience", { underline: true });
      doc.moveDown(0.5);
      doc.fillColor("#334155").fontSize(10).text(experience, { align: "left", lineGap: 4 });
      doc.moveDown(1.5);
    }

    // Footer
    doc.fillColor("#94A3B8").fontSize(8).text(
      "InternArea Verification Token: ACTIVE_CV_LINKED_PRO",
      doc.page.width - 250,
      doc.page.height - 60,
      { width: 200, align: "right" }
    );

    doc.end();

    return new Promise<NextResponse>((resolve) => {
      doc.on("end", () => {
        const result = Buffer.concat(chunks);
        resolve(
          new NextResponse(result, {
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": `attachment; filename="Resume_${(name || "Applicant").replace(/\s+/g, "_")}.pdf"`,
            },
          })
        );
      });
    });

  } catch (error: any) {
    console.error("PDF generation error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
