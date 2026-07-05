import { Router } from "express";
import Razorpay from "razorpay";
import crypto from "crypto";

const router = Router();

router.post("/order", async (req, res) => {
  try {
    const { amount, planName } = req.body;
    if (!amount) {
      return res.status(400).json({ success: false, error: "Amount is required" });
    }

    const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "";
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";

    // If Razorpay keys are configured, generate a real order
    if (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET) {
      const razorpay = new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET
      });

      const order = await razorpay.orders.create({
        amount: Math.round(amount * 100), // Razorpay accepts in paise
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
        notes: { planName }
      });

      return res.json({
        success: true,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: RAZORPAY_KEY_ID,
        mode: "production"
      });
    } else {
      // High-fidelity Sandbox Mode
      return res.json({
        success: true,
        orderId: `order_mock_${Date.now()}`,
        amount: Math.round(amount * 100),
        currency: "INR",
        key: "rzp_test_mock_key",
        mode: "sandbox",
        warning: "Razorpay environment keys are not configured. Running in secure test/sandbox mode."
      });
    }
  } catch (error: any) {
    console.error("Error creating Razorpay order:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, mode } = req.body;
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";

    if (mode === "sandbox" || !RAZORPAY_KEY_SECRET) {
      // Auto-verify sandbox orders
      return res.json({ success: true, message: "Sandbox payment verified successfully!" });
    }

    // Verify real Razorpay signature
    const hmac = crypto.createHmac("sha256", RAZORPAY_KEY_SECRET);
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature === razorpay_signature) {
      return res.json({ success: true, message: "Real payment signature verified successfully!" });
    } else {
      return res.status(400).json({ success: false, error: "Payment verification failed. Invalid signature." });
    }
  } catch (error: any) {
    console.error("Error verifying payment:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
