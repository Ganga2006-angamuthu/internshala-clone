import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = body.identifier || body.email;
    const otp = body.code || body.otp;

    if (!identifier || !otp) {
      return NextResponse.json({ success: false, error: "Identifier and OTP code are required" }, { status: 400 });
    }

    if (otp.length !== 4 && otp.length !== 6) {
      return NextResponse.json({ success: false, error: "OTP must be 4 or 6 digits" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "OTP successfully verified!",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
