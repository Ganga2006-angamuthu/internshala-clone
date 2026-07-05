export interface OtpRecord {
  code: string;
  expiresAt: number;
}

export interface PaymentOrderRequestBody {
  amount: number;
  planName?: string;
}

export interface PaymentVerifyRequestBody {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  mode: 'production' | 'sandbox';
}
