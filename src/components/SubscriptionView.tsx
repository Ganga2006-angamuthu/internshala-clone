import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Invoice } from '../types';

interface SubscriptionViewProps {
  currentPlan: 'free' | 'bronze' | 'silver' | 'gold';
  onUpdatePlan: (plan: 'free' | 'bronze' | 'silver' | 'gold', amount: number) => void;
  simulatedHour: number;
  invoices: Invoice[];
  userEmail: string;
  triggerOtpSim: (reason: string, onVerify: () => void) => void;
}

export default function SubscriptionView({
  currentPlan,
  onUpdatePlan,
  simulatedHour,
  invoices,
  userEmail,
  triggerOtpSim
}: SubscriptionViewProps) {
  const { t } = useTranslation();
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'bronze' | 'silver' | 'gold'>('bronze');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  // Time-restricted payments check: only allowed between 10:00 AM and 11:00 AM IST.
  // Our simulatedHour is either 10, 12, or 15.
  const isPaymentWindowOpen = simulatedHour === 10;

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePurchase = async (plan: 'free' | 'bronze' | 'silver' | 'gold', price: number) => {
    setErrorMsg(null);

    if (!isPaymentWindowOpen) {
      setErrorMsg(
        t('Payment Blocked: Transactions are only allowed between 10:00 AM and 11:00 AM IST. Current hour is outside this window.')
      );
      return;
    }

    if (plan === currentPlan) {
      setErrorMsg(t('You are already subscribed to this plan.'));
      return;
    }

    setIsPaying(true);

    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        throw new Error(t("Failed to load Razorpay SDK. Please check your internet connection."));
      }

      const orderRes = await fetch('/api/payments/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount: price, planName: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan` }),
      });

      if (!orderRes.ok) {
        const errText = await orderRes.text();
        throw new Error(errText || t("Failed to create payment order"));
      }

      const orderData = await orderRes.json();
      if (!orderData.success) {
        throw new Error(orderData.error || t("Failed to initiate payment"));
      }

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Intern Area",
        description: `${t('Upgrade to')} ${plan.toUpperCase()} ${t('Plan')}`,
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            setIsPaying(true);
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id || orderData.orderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                mode: orderData.mode
              }),
            });

            if (!verifyRes.ok) {
              const verifyErr = await verifyRes.text();
              throw new Error(verifyErr || t("Payment verification failed"));
            }

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              onUpdatePlan(plan, price);
            } else {
              throw new Error(verifyData.error || t("Payment verification failed"));
            }
          } catch (err: any) {
            setErrorMsg(`${t('Verification Error')}: ${err.message}`);
          } finally {
            setIsPaying(false);
          }
        },
        prefill: {
          name: "Ganga Angamuthu",
          email: userEmail,
          contact: "+919876543210"
        },
        theme: {
          color: "#2563EB"
        },
        modal: {
          ondismiss: function () {
            setIsPaying(false);
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setErrorMsg(`${t('Payment Initialization Error')}: ${err.message}`);
      setIsPaying(false);
    }
  };

  const planInfo = [
    { key: 'free', name: t('Free Plan'), price: 0, limit: t('Apply for 1 internship/month'), desc: t('Basic package to explore general listings and profiles.') },
    { key: 'bronze', name: t('Bronze Plan'), price: 100, limit: t('Apply for 3 internships/month'), desc: t('Step up your application rate for a jumpstart.') },
    { key: 'silver', name: t('Silver Plan'), price: 300, limit: t('Apply for 5 internships/month'), desc: t('Best value for students applying across various domains.') },
    { key: 'gold', name: t('Gold Plan'), price: 1000, limit: t('Unlimited applications'), desc: t('Premium access for fast-track career builders.') },
  ];

  return (
    <div id="subscription-section" className="grid grid-cols-12 gap-8">
      {/* Plans comparison */}
      <div className="col-span-12 lg:col-span-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{t('Choose Your Subscription Plan')}</h2>
              <p className="text-xs text-slate-500 mt-1">
                {t('Select a plan to start submitting your premium internship applications.')}
              </p>
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 text-[10px] font-extrabold uppercase rounded-full tracking-wider ${
                isPaymentWindowOpen 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {isPaymentWindowOpen ? t('● Payments Open (10-11 AM)') : t('● Payments Closed (10-11 AM Only)')}
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold mb-6 flex items-center gap-2">
              <span>⚠️</span>
              <span>{t(errorMsg)}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {planInfo.map((plan) => {
              const isActive = currentPlan === plan.key;
              return (
                <div
                  key={plan.key}
                  className={`border-2 rounded-xl p-5 transition-all relative flex flex-col justify-between ${
                    isActive
                      ? 'border-blue-600 bg-blue-50/30 shadow-sm'
                      : 'border-slate-100 hover:border-slate-300 bg-white'
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-3 right-3 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                      {t('Active')}
                    </div>
                  )}

                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      {plan.name}
                    </span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-2xl font-black text-slate-900">₹{plan.price}</span>
                      <span className="text-slate-400 text-xs">/{t('month')}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-bold mt-3 text-blue-600 bg-blue-50/50 inline-block px-2 py-1 rounded border border-blue-100">
                      🎯 {plan.limit}
                    </p>
                    <p className="text-xs text-slate-500 mt-2">
                      {plan.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    {isActive ? (
                      <button
                        disabled
                        className="w-full bg-slate-100 text-slate-400 py-2 rounded-lg text-xs font-bold uppercase cursor-not-allowed"
                      >
                        {t('Current Plan')}
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePurchase(plan.key as any, plan.price)}
                        disabled={isPaying || plan.price === 0}
                        className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition-colors shadow-sm cursor-pointer ${
                          plan.price === 0
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {isPaying ? t('Processing...') : plan.price === 0 ? t('Downgrade') : `${t('Pay')} ₹${plan.price} ${t('Now')}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Invoice list side panel */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          <h3 className="font-bold text-slate-900 text-sm mb-4">{t('Invoice History')}</h3>
          <p className="text-xs text-slate-500 mb-4">
            {t('Below are your verified billing invoices. Invoices are automatically generated and emailed to you after successful transactions.')}
          </p>

          {invoices.length === 0 ? (
            <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center">
              <span className="text-2xl">🧾</span>
              <p className="text-slate-400 text-xs mt-2 italic">{t('No transactions recorded yet.')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => setViewingInvoice(inv)}
                  className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all cursor-pointer flex justify-between items-center"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800 uppercase">{t(inv.planName)}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{inv.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-blue-600">₹{inv.amount}</p>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 uppercase">
                      {t(inv.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invoice Details Dialog Modal */}
      {viewingInvoice && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-slate-900 text-white p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-lg font-bold">{t('Billing Receipt')}</h4>
                  <p className="text-[10px] text-slate-400 uppercase mt-0.5">{t('InternArea Invoice No.')} {viewingInvoice.id}</p>
                </div>
                <button
                  onClick={() => setViewingInvoice(null)}
                  className="text-slate-400 hover:text-white text-lg font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{t('Recipient Details')}</span>
                <p className="text-xs font-bold text-slate-800 mt-1">{viewingInvoice.billingEmail}</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">{t('Plan Description')}</span>
                  <span className="font-bold text-slate-800 uppercase">{t(viewingInvoice.planName)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">{t('Date Issued')}</span>
                  <span className="font-bold text-slate-800">{viewingInvoice.date}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">{t('Gateway Status')}</span>
                  <span className="font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 text-[10px]">
                    {t(viewingInvoice.status)}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 mt-2">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold text-slate-800">{t('Total Charged')}</span>
                  <span className="text-xl font-black text-blue-600">₹{viewingInvoice.amount}</span>
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-[10px] text-blue-700">
                <p className="font-bold">✨ {t('Simulated Notification sent successfully:')}</p>
                <p className="mt-1">
                  {t('An email receipt with full invoice billing tokens has been delivered to')}{' '}
                  <span className="underline">{viewingInvoice.billingEmail}</span>.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 border-t border-slate-100 text-right">
              <button
                onClick={() => setViewingInvoice(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer uppercase tracking-wider"
              >
                {t('Close Receipt')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
