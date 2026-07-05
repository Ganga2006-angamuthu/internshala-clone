import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = body.identifier || body.email;
    if (!identifier) {
      return NextResponse.json({ success: false, error: "Email or phone number is required" }, { status: 400 });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[OTP Engine] Generated code ${code} for ${identifier}`);

    const isEmail = identifier.includes('@');
    const message = isEmail 
      ? "OTP successfully sent to your registered email."
      : "OTP successfully sent to your registered mobile phone.";

    return NextResponse.json({
      success: true,
      message,
      code, // Included for the real-time simulation panel
      otpBypass: code, // Added compatibility for sandbox bypass checks
      mode: 'sandbox', // Enable sandbox bypass code display in UI
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
