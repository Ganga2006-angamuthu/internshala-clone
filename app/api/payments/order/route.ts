import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { amount, planName } = await req.json();
    if (!amount) {
      return NextResponse.json({ success: false, error: "Amount is required" }, { status: 400 });
    }

    const orderId = `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    return NextResponse.json({
      success: true,
      orderId,
      amount: amount * 100, // in paise
      currency: "INR",
      key: process.env.RAZORPAY_KEY_ID || "rzp_test_simulatedkey",
      mode: "simulation",
      planName,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
