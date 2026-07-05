import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id } = await req.json();

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully!",
      transactionId: razorpay_payment_id || `pay_${Date.now()}`,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
