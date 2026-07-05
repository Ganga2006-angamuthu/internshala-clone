const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const Subscription = require("../Model/Subscription");
const Payment = require("../Model/Payment");
const Resume = require("../Model/Resume");
const {
  isWithinPaymentWindow,
  getMinutesUntilNextPaymentWindow,
} = require("../utils/timeWindow");
const { sendInvoiceEmail } = require("../utils/emailService");

// Plan details
const PLANS = {
  Free: { name: "Free", price: 0, applicationsPerMonth: 1 },
  Bronze: { name: "Bronze", price: 100, applicationsPerMonth: 3 },
  Silver: { name: "Silver", price: 300, applicationsPerMonth: 5 },
  Gold: { name: "Gold", price: 1000, applicationsPerMonth: 999 }, // 999 = unlimited
};

// 1. Check if payment is allowed (time window validation)
router.get("/payment-allowed", (req, res) => {
  const allowed = isWithinPaymentWindow();

  if (!allowed) {
    const minutesRemaining = getMinutesUntilNextPaymentWindow();
    return res.status(403).json({
      allowed: false,
      message: `Payments are only allowed between 10:00 AM and 11:00 AM IST. Next available in ${minutesRemaining} minutes.`,
      nextPaymentWindow: new Date(Date.now() + minutesRemaining * 60000),
    });
  }

  res.json({
    allowed: true,
    message: "Payment window is open",
  });
});

// 2. Create subscription order (Razorpay)
router.post("/subscription/create-order", async (req, res) => {
  try {
    const { userId, planName, userEmail } = req.body;

    if (!userId || !planName) {
      return res.status(400).json({
        message: "User ID and plan name are required",
      });
    }

    // Check payment time window
    if (!isWithinPaymentWindow()) {
      const minutesRemaining = getMinutesUntilNextPaymentWindow();
      return res.status(403).json({
        allowed: false,
        message: `Payments are only allowed between 10:00 AM and 11:00 AM IST. Next available in ${minutesRemaining} minutes.`,
      });
    }

    // Validate plan
    if (!PLANS[planName]) {
      return res.status(400).json({
        message: `Invalid plan. Available plans: ${Object.keys(PLANS).join(", ")}`,
      });
    }

    const plan = PLANS[planName];

    // Create subscription record
    const subscription = new Subscription({
      userId,
      planName,
      price: plan.price,
      applicationsPerMonth: plan.applicationsPerMonth,
      paymentStatus: "pending",
      startDate: new Date(),
    });

    // Generate order ID for Razorpay integration
    // In real app, integrate with Razorpay SDK
    const orderId = `order_${Date.now()}_${userId}`;

    subscription.razorpayOrderId = orderId;
    await subscription.save();

    res.status(201).json({
      message: "Order created successfully",
      order: {
        orderId,
        amount: plan.price * 100, // Razorpay expects amount in paise
        currency: "INR",
        planName,
        email: userEmail,
      },
      subscriptionId: subscription._id,
    });
  } catch (error) {
    console.error("Error creating subscription order:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 3. Verify subscription payment (Razorpay webhook)
router.post("/subscription/verify-payment", async (req, res) => {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      subscriptionId,
      userEmail,
    } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        message: "Razorpay payment details are required",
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

    // Update subscription
    const subscription = await Subscription.findById(subscriptionId);

    if (!subscription) {
      return res.status(404).json({
        message: "Subscription not found",
      });
    }

    subscription.paymentStatus = "completed";
    subscription.razorpayPaymentId = razorpayPaymentId;
    subscription.endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    await subscription.save();

    // Create payment record
    const payment = new Payment({
      userId: subscription.userId,
      amount: subscription.price,
      currency: "INR",
      paymentType: "subscription",
      relatedId: subscription._id,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      status: "completed",
      paymentTime: new Date(),
      invoiceNumber: `INV-${Date.now()}`,
    });

    await payment.save();

    // Send invoice email
    if (userEmail) {
      const invoiceData = {
        invoiceNumber: payment.invoiceNumber,
        planName: subscription.planName,
        amount: subscription.price,
        currency: "INR",
        paymentDate: new Date().toLocaleDateString(),
        invoiceUrl: `/invoices/${payment._id}`, // In real app, generate actual invoice PDF
      };

      await sendInvoiceEmail(userEmail, invoiceData);
    }

    res.json({
      message: "Payment verified successfully",
      subscription,
      payment,
    });
  } catch (error) {
    console.error("Error verifying payment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 4. Get user's current subscription
router.get("/subscription/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const subscription = await Subscription.findOne({ userId }).sort({
      createdAt: -1,
    });

    if (!subscription) {
      return res.json({
        message: "No active subscription",
        subscription: null,
        defaultPlan: PLANS.Free,
      });
    }

    res.json({
      message: "Subscription retrieved successfully",
      subscription,
    });
  } catch (error) {
    console.error("Error fetching subscription:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 5. Check applications remaining for user
router.get("/subscription/:userId/applications-remaining", async (req, res) => {
  try {
    const { userId } = req.params;

    const subscription = await Subscription.findOne({ userId }).sort({
      createdAt: -1,
    });

    if (!subscription) {
      const defaultPlan = PLANS.Free;
      return res.json({
        userId,
        planName: "Free",
        applicationsPerMonth: defaultPlan.applicationsPerMonth,
        applicationsUsed: 0,
        applicationsRemaining: defaultPlan.applicationsPerMonth,
        monthlyResetDate: new Date(),
      });
    }

    // Check if month has reset
    const now = new Date();
    const lastResetDate = new Date(subscription.monthlyResetDate);

    if (
      now.getMonth() !== lastResetDate.getMonth() ||
      now.getFullYear() !== lastResetDate.getFullYear()
    ) {
      // Reset monthly count
      subscription.applicationsUsed = 0;
      subscription.monthlyResetDate = now;
      await subscription.save();
    }

    const remaining =
      subscription.applicationsPerMonth === 999
        ? "unlimited"
        : subscription.applicationsPerMonth - subscription.applicationsUsed;

    res.json({
      userId,
      planName: subscription.planName,
      applicationsPerMonth: subscription.applicationsPerMonth,
      applicationsUsed: subscription.applicationsUsed,
      applicationsRemaining: remaining,
      monthlyResetDate: subscription.monthlyResetDate,
    });
  } catch (error) {
    console.error("Error checking applications:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 6. Increment application usage
router.post("/subscription/:userId/use-application", async (req, res) => {
  try {
    const { userId } = req.params;

    const subscription = await Subscription.findOne({ userId }).sort({
      createdAt: -1,
    });

    if (!subscription) {
      return res.status(404).json({
        message: "Subscription not found",
      });
    }

    // Check if month has reset
    const now = new Date();
    const lastResetDate = new Date(subscription.monthlyResetDate);

    if (
      now.getMonth() !== lastResetDate.getMonth() ||
      now.getFullYear() !== lastResetDate.getFullYear()
    ) {
      subscription.applicationsUsed = 0;
      subscription.monthlyResetDate = now;
    }

    // Check if limit reached
    if (
      subscription.applicationsPerMonth !== 999 &&
      subscription.applicationsUsed >= subscription.applicationsPerMonth
    ) {
      return res.status(403).json({
        message: "Monthly application limit reached",
        limit: subscription.applicationsPerMonth,
        used: subscription.applicationsUsed,
      });
    }

    subscription.applicationsUsed += 1;
    await subscription.save();

    res.json({
      message: "Application usage updated",
      subscription,
    });
  } catch (error) {
    console.error("Error updating application usage:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 7. Get all available plans
router.get("/plans", (req, res) => {
  res.json({
    message: "Available plans",
    plans: PLANS,
  });
});

module.exports = router;
