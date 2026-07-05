const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const PDFDocument = require("pdfkit");
const Resume = require("../Model/Resume");
const Payment = require("../Model/Payment");
const Subscription = require("../Model/Subscription");
const { generateOTP, isOTPExpired } = require("../utils/otpGenerator");
const { sendOTPEmail, sendInvoiceEmail } = require("../utils/emailService");

// Resume generation cost
const RESUME_COST = 50; // ₹50

// 1. Request resume creation (OTP verification)
router.post("/resume/request", async (req, res) => {
  try {
    const { userId, email } = req.body;

    if (!userId || !email) {
      return res.status(400).json({
        message: "User ID and email are required",
      });
    }

    // Check if user has premium subscription
    const subscription = await Subscription.findOne({ userId }).sort({
      createdAt: -1,
    });

    if (
      !subscription ||
      subscription.planName === "Free" ||
      subscription.paymentStatus !== "completed"
    ) {
      return res.status(403).json({
        message:
          "Resume builder is only available for premium plan subscribers",
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP temporarily (in real app, use session or cache)
    const otpRecord = {
      userId,
      email,
      otp: crypto.createHash("sha256").update(otp).digest("hex"),
      expiresAt: otpExpiresAt,
      purpose: "resume_creation",
    };

    // Send OTP email
    const result = await sendOTPEmail(email, otp, "resume_creation");

    if (!result.success) {
      return res.status(500).json({
        message: "Failed to send OTP email",
      });
    }

    res.json({
      message: "OTP sent to your email",
      otpExpiry: otpExpiresAt,
    });
  } catch (error) {
    console.error("Error requesting resume creation:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 2. Save resume details
router.post("/resume/save", async (req, res) => {
  try {
    const {
      userId,
      fullName,
      email,
      phone,
      personalInfo,
      qualifications,
      experience,
      skills,
      photo,
    } = req.body;

    if (!userId) {
      return res.status(400).json({
        message: "User ID is required",
      });
    }

    let resume = await Resume.findOne({ userId });

    if (!resume) {
      resume = new Resume({ userId });
    }

    // Update resume details
    resume.fullName = fullName;
    resume.email = email;
    resume.phone = phone;
    resume.personalInfo = personalInfo;
    resume.qualifications = qualifications;
    resume.experience = experience;
    resume.skills = skills;

    // Store photo if provided
    if (photo) {
      resume.photo = Buffer.from(photo, "base64");
      resume.photoFilename = `photo_${userId}.jpg`;
    }

    resume.paymentStatus = "pending";
    await resume.save();

    res.status(201).json({
      message: "Resume details saved successfully",
      resume,
    });
  } catch (error) {
    console.error("Error saving resume:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 3. Create resume payment order
router.post("/resume/create-payment-order", async (req, res) => {
  try {
    const { resumeId, userEmail } = req.body;

    if (!resumeId) {
      return res.status(400).json({
        message: "Resume ID is required",
      });
    }

    const resume = await Resume.findById(resumeId);

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    // Check if already paid
    if (resume.paymentStatus === "completed") {
      return res.status(400).json({
        message: "Payment already completed for this resume",
      });
    }

    // Generate Razorpay order
    const orderId = `resume_order_${Date.now()}_${resume.userId}`;
    resume.razorpayOrderId = orderId;
    await resume.save();

    res.status(201).json({
      message: "Payment order created",
      order: {
        orderId,
        amount: RESUME_COST * 100, // Convert to paise
        currency: "INR",
        description: "Resume Generation",
        email: userEmail,
      },
      resumeId,
    });
  } catch (error) {
    console.error("Error creating resume payment order:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 4. Verify resume payment and generate PDF
router.post("/resume/verify-payment", async (req, res) => {
  try {
    const {
      resumeId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      userEmail,
    } = req.body;

    if (
      !resumeId ||
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !razorpaySignature
    ) {
      return res.status(400).json({
        message: "All payment details are required",
      });
    }

    // Verify Razorpay signature
    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      return res.status(401).json({
        message: "Invalid payment signature",
      });
    }

    const resume = await Resume.findById(resumeId);

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    // Generate PDF
    const pdfDoc = new PDFDocument();
    let pdfBuffer = Buffer.alloc(0);

    pdfDoc.on("data", (chunk) => {
      pdfBuffer = Buffer.concat([pdfBuffer, chunk]);
    });

    pdfDoc.on("end", async () => {
      // Save PDF to resume
      resume.resumePdf = pdfBuffer;
      resume.resumeFilename = `resume_${resume.userId}.pdf`;
      resume.paymentStatus = "completed";
      resume.razorpayPaymentId = razorpayPaymentId;
      resume.updatedAt = new Date();

      await resume.save();

      // Create payment record
      const payment = new Payment({
        userId: resume.userId,
        amount: RESUME_COST,
        currency: "INR",
        paymentType: "resume",
        relatedId: resume._id,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        status: "completed",
        paymentTime: new Date(),
        invoiceNumber: `RES-INV-${Date.now()}`,
      });

      await payment.save();

      // Send invoice email
      if (userEmail) {
        const invoiceData = {
          invoiceNumber: payment.invoiceNumber,
          planName: "Resume Generation",
          amount: RESUME_COST,
          currency: "INR",
          paymentDate: new Date().toLocaleDateString(),
          invoiceUrl: `/invoices/${payment._id}`,
        };

        await sendInvoiceEmail(userEmail, invoiceData);
      }
    });

    // Build PDF content
    pdfDoc.fontSize(20).text(resume.fullName, { align: "center" });
    pdfDoc.fontSize(10).text(resume.email, { align: "center" });
    pdfDoc.text(resume.phone, { align: "center" });
    pdfDoc.moveDown();

    // Personal Info
    if (resume.personalInfo) {
      pdfDoc.fontSize(14).text("Personal Information");
      pdfDoc.fontSize(10).text(resume.personalInfo.address || "");
      pdfDoc.text(
        `${resume.personalInfo.city}, ${resume.personalInfo.state}, ${resume.personalInfo.country}`
      );
      pdfDoc.moveDown();
    }

    // Qualifications
    if (resume.qualifications && resume.qualifications.length > 0) {
      pdfDoc.fontSize(14).text("Education");
      resume.qualifications.forEach((qual) => {
        pdfDoc.fontSize(10).text(`${qual.degree} in ${qual.field}`);
        pdfDoc.text(`${qual.institution} (${qual.year})`);
        if (qual.percentage) pdfDoc.text(`Percentage: ${qual.percentage}`);
      });
      pdfDoc.moveDown();
    }

    // Experience
    if (resume.experience && resume.experience.length > 0) {
      pdfDoc.fontSize(14).text("Experience");
      resume.experience.forEach((exp) => {
        pdfDoc.fontSize(10).text(`${exp.jobTitle} at ${exp.company}`);
        pdfDoc.text(`Duration: ${exp.duration}`);
        pdfDoc.text(exp.description);
      });
      pdfDoc.moveDown();
    }

    // Skills
    if (resume.skills && resume.skills.length > 0) {
      pdfDoc.fontSize(14).text("Skills");
      pdfDoc.fontSize(10).text(resume.skills.join(", "));
      pdfDoc.moveDown();
    }

    pdfDoc.end();

    // Return success response
    setTimeout(() => {
      res.json({
        message: "Payment verified and resume generated successfully",
        resume: {
          id: resume._id,
          filename: resume.resumeFilename,
          userId: resume.userId,
        },
        payment,
      });
    }, 1000);
  } catch (error) {
    console.error("Error verifying resume payment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 5. Get resume by ID
router.get("/resume/:resumeId", async (req, res) => {
  try {
    const { resumeId } = req.params;

    const resume = await Resume.findById(resumeId);

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    res.json({
      message: "Resume retrieved successfully",
      resume,
    });
  } catch (error) {
    console.error("Error fetching resume:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 6. Get user's resume
router.get("/resume/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const resume = await Resume.findOne({ userId });

    if (!resume) {
      return res.status(404).json({
        message: "No resume found for this user",
      });
    }

    res.json({
      message: "Resume retrieved successfully",
      resume,
    });
  } catch (error) {
    console.error("Error fetching user resume:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 7. Download resume PDF
router.get("/resume/:resumeId/download", async (req, res) => {
  try {
    const { resumeId } = req.params;

    const resume = await Resume.findById(resumeId);

    if (!resume || !resume.resumePdf) {
      return res.status(404).json({
        message: "Resume PDF not found",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${resume.resumeFilename}"`
    );
    res.send(resume.resumePdf);
  } catch (error) {
    console.error("Error downloading resume:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
