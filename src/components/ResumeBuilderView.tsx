import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, ResumeData } from '../types';

interface ResumeBuilderViewProps {
  user: User | null;
  onSaveResume: (resume: ResumeData) => void;
  triggerOtpSim: (reason: string, onVerify: () => void) => void;
  simulatedHour: number;
}

export default function ResumeBuilderView({
  user,
  onSaveResume,
  triggerOtpSim,
  simulatedHour
}: ResumeBuilderViewProps) {
  const { t } = useTranslation();
  const [formName, setFormName] = useState(user?.fullName || '');
  const [formEmail, setFormEmail] = useState(user?.email || '');
  const [formPhone, setFormPhone] = useState(user?.phone || '');
  const [qualifications, setQualifications] = useState('');
  const [experience, setExperience] = useState('');
  const [personalInfo, setPersonalInfo] = useState('');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=60');
  const [dragOver, setDragOver] = useState(false);

  const [verificationPassed, setVerificationPassed] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const isPremiumUser = user && user.plan !== 'free';
  const isPaymentWindowOpen = simulatedHour === 10;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setPhotoUrl(uploadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setPhotoUrl(uploadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [isDownloading, setIsDownloading] = useState(false);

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

  const handleDownloadPdf = async () => {
    if (!user?.resumeData) return;
    setIsDownloading(true);
    try {
      const response = await fetch('/api/resume/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(user.resumeData),
      });

      if (!response.ok) {
        throw new Error("Failed to generate PDF. Please try again.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Resume_${user.resumeData.name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error(err);
      alert(err.message || t("Failed to download PDF CV"));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      setErrorMsg(t('Please log in first to build your resume.'));
      return;
    }

    if (!isPremiumUser) {
      setErrorMsg(t('This feature is premium only. Please purchase a Bronze, Silver, or Gold plan to use the Resume Builder.'));
      return;
    }

    if (!formName || !formEmail || !formPhone || !qualifications || !experience || !personalInfo) {
      setErrorMsg(t('Please fill in all the details before building your resume.'));
      return;
    }

    // Check payment hours
    if (!isPaymentWindowOpen) {
      setErrorMsg(t('Razorpay transaction window is restricted: Payments are only allowed between 10:00 AM and 11:00 AM IST. Current hour is blocked.'));
      return;
    }

    // Step 1: Send OTP to student's registered email for verification.
    triggerOtpSim(`Verify Resume Builder payment (₹50) for ${formEmail}`, () => {
      setVerificationPassed(true);
      setIsProcessing(true);

      const executePayment = async () => {
        try {
          const isLoaded = await loadRazorpayScript();
          if (!isLoaded) {
            throw new Error("Failed to load Razorpay SDK. Please check your internet connection.");
          }

          const orderRes = await fetch('/api/payments/order', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ amount: 50, planName: 'Premium CV Generation Service' }),
          });

          if (!orderRes.ok) {
            const errText = await orderRes.text();
            throw new Error(errText || "Failed to create payment order");
          }

          const orderData = await orderRes.json();
          if (!orderData.success) {
            throw new Error(orderData.error || "Failed to initiate payment");
          }

          const options = {
            key: orderData.key,
            amount: orderData.amount,
            currency: orderData.currency,
            name: "Intern Area",
            description: "Premium CV Generation Service (₹50)",
            order_id: orderData.orderId,
            handler: async function (response: any) {
              try {
                setIsProcessing(true);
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
                  throw new Error(verifyErr || "Payment verification failed");
                }

                const verifyData = await verifyRes.json();
                if (verifyData.success) {
                  setPaymentCompleted(true);
                  onSaveResume({
                    name: formName,
                    email: formEmail,
                    phone: formPhone,
                    qualifications,
                    experience,
                    personalInfo,
                    photoUrl
                  });
                } else {
                  throw new Error(verifyData.error || "Payment verification failed");
                }
              } catch (err: any) {
                setErrorMsg(`Verification Error: ${err.message}`);
              } finally {
                setIsProcessing(false);
              }
            },
            prefill: {
              name: formName,
              email: formEmail,
              contact: formPhone
            },
            theme: {
              color: "#2563EB"
            },
            modal: {
              ondismiss: function () {
                setIsProcessing(false);
              }
            }
          };

          const rzp = new (window as any).Razorpay(options);
          rzp.open();
        } catch (err: any) {
          setErrorMsg(`Payment Error: ${err.message}`);
          setIsProcessing(false);
        }
      };

      executePayment();
    });
  };

  const handleResetForm = () => {
    setVerificationPassed(false);
    setPaymentCompleted(false);
    setQualifications('');
    setExperience('');
    setPersonalInfo('');
  };

  // If user is on Free plan, show warning blocking access
  if (!isPremiumUser) {
    return (
      <div id="resume-builder-section" className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center my-12">
        <span className="text-4xl block mb-4">🔒</span>
        <h2 className="text-xl font-bold text-slate-900">{t('Premium Resume Builder Only')}</h2>
        <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
          {t('The professional Resume Builder tool is a Premium exclusive feature available to Bronze, Silver, and Gold tier subscribers. It requires a verification fee of ₹50 per CV.')}
        </p>
        <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl">
          <p className="text-xs font-semibold text-slate-700">{t('Your current plan')}: <span className="text-blue-600 uppercase font-black">{t('Free Plan')}</span></p>
        </div>
        <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider mt-4">
          {t('Please navigate to the "Subscription" tab above to upgrade!')}
        </p>
      </div>
    );
  }

  return (
    <div id="resume-builder-section" className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 max-w-4xl mx-auto">
        <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{t('Premium Resume Creation')}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('Input your profile attributes below to compile a standard, professional resume.')}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100 uppercase tracking-tight">
              {t('Premium CV')}: ₹50
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold mb-6">
            ⚠️ {t(errorMsg)}
          </div>
        )}

        {paymentCompleted && user?.resumeData ? (
          <div className="space-y-8 animate-fade-in">
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs flex justify-between items-center">
              <div>
                <p className="font-bold">✓ {t('CV Generated Successfully!')}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{t('Your Razorpay receipt was cleared and this CV is attached to your user profile.')}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleDownloadPdf}
                  disabled={isDownloading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] px-3 py-1.5 rounded uppercase transition-colors cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  {isDownloading ? t('Downloading...') : `📥 ${t('Download PDF CV')}`}
                </button>
                <button
                  onClick={handleResetForm}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] px-3 py-1.5 rounded uppercase transition-colors cursor-pointer"
                >
                  {t('Create Another CV')}
                </button>
              </div>
            </div>

            {/* Generated Resume Canvas */}
            <div className="border border-slate-200 rounded-xl bg-white shadow-lg overflow-hidden max-w-2xl mx-auto" id="resume-canvas">
              {/* Head accent */}
              <div className="bg-slate-900 p-8 text-white flex flex-col md:flex-row gap-6 items-center justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src={user.resumeData.photoUrl}
                    alt="Resume Avatar"
                    className="w-16 h-16 rounded-full border-2 border-white object-cover shadow-sm bg-slate-800"
                  />
                  <div>
                    <h3 className="text-xl font-bold">{user.resumeData.name}</h3>
                    <p className="text-xs text-blue-400 font-medium">{t('Verified Applicant')}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{user.resumeData.personalInfo}</p>
                  </div>
                </div>
                <div className="text-xs text-slate-300 md:text-right font-mono space-y-1">
                  <p>📧 {user.resumeData.email}</p>
                  <p>📞 {user.resumeData.phone}</p>
                  <p>🛡️ {t('Plan')}: {t(user.plan.toUpperCase())}</p>
                </div>
              </div>

              {/* Body */}
              <div className="p-8 space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3">
                    {t('Academic Qualifications')}
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium whitespace-pre-line">
                    {user.resumeData.qualifications}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3">
                    {t('Professional Experience')}
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium whitespace-pre-line">
                    {user.resumeData.experience}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📋</span>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{t('Linked Profile Token')}</p>
                      <p className="text-[10px] text-slate-500">{t('Auto-injects into all upcoming applications')}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-blue-600 font-extrabold uppercase font-mono bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    ACTIVE_CV_LINKED
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {t('Full Name')}
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Alex Rodriguez"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {t('Registered Email')}
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="e.g. user@example.com"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {t('Contact Phone')}
                </label>
                <input
                  type="text"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
              </div>

              {/* Drag and drop profile photo upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {t('Applicant Photo')}
                </label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('file-upload-input')?.click()}
                  className={`border-2 border-dashed rounded-lg p-3 text-center cursor-pointer transition-colors flex items-center justify-between ${
                    dragOver ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="file"
                    id="file-upload-input"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <div className="flex items-center gap-3">
                    <img
                      src={photoUrl}
                      alt="Avatar Preview"
                      className="w-10 h-10 rounded-full object-cover bg-slate-100 border border-slate-200"
                    />
                    <div className="text-left">
                      <p className="text-[11px] font-bold text-slate-700">{t('Drag or click to upload')}</p>
                      <p className="text-[9px] text-slate-400">{t('Supports JPG, PNG formats')}</p>
                    </div>
                  </div>
                  <span className="text-lg">📁</span>
                </div>
              </div>
            </div>

            {/* Qualifications */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {t('Academic Qualifications (Degree, College, GPA, Year)')}
              </label>
              <textarea
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                rows={3}
                placeholder="e.g. B.Tech in Computer Science&#13;IIT Bombay (GPA: 9.2/10)&#13;Graduation Year: 2026"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none resize-none font-mono"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {t('Professional Experience & Projects')}
              </label>
              <textarea
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                rows={3}
                placeholder="e.g. Summer Intern at GrowthLabs (Mumbai): Developed responsive frontend pages using React and scaled application loading speeds by 24%."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none resize-none font-mono"
              />
            </div>

            {/* Personal Information */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {t('Personal Statement & Summary')}
              </label>
              <textarea
                value={personalInfo}
                onChange={(e) => setPersonalInfo(e.target.value)}
                rows={2}
                placeholder="e.g. Passionate software builder eager to collaborate on full-stack web architectures."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none resize-none"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                * {t('Generates and automatically links to profile')}
              </span>
              <button
                type="submit"
                disabled={isProcessing}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-6 rounded-lg text-xs uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
              >
                {isProcessing ? t('Simulating Razorpay Payment...') : t('Verify OTP & Pay ₹50')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
