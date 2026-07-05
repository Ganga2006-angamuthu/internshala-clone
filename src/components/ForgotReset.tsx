import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface ForgotResetProps {
  onBackToLogin: () => void;
  onResetSuccess: (newPassword: string) => void;
  resetAttemptsToday: number;
  incrementResetAttempts: () => void;
}

export default function ForgotReset({
  onBackToLogin,
  onResetSuccess,
  resetAttemptsToday,
  incrementResetAttempts
}: ForgotResetProps) {
  const { t } = useTranslation();
  const [identifier, setIdentifier] = useState('');
  const [step, setStep] = useState<'request' | 'verify' | 'success'>('request');
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [generatedPass, setGeneratedPass] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [sandboxCode, setSandboxCode] = useState<string | null>(null);
  const [passLength, setPassLength] = useState<number>(14);
  const [copied, setCopied] = useState(false);

  // Random letters-only password generator (A-Z, a-z)
  const generateLettersOnlyPassword = (length: number): string => {
    const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * letters.length);
      result += letters[randomIndex];
    }
    return result;
  };

  // Generate initial password when success is reached
  useEffect(() => {
    if (step === 'success' && !generatedPass) {
      const pass = generateLettersOnlyPassword(passLength);
      setGeneratedPass(pass);
    }
  }, [step, passLength, generatedPass]);

  const handleRegenerate = () => {
    const pass = generateLettersOnlyPassword(passLength);
    setGeneratedPass(pass);
    setCopied(false);
    
    // Save updated password in registered users list
    updateSavedUserPassword(pass);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedPass);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Check and rate-limit reset requests to once per day per email/phone
  const checkDailyLimitExceeded = (idVal: string): boolean => {
    const todayStr = new Date().toISOString().split('T')[0];
    const savedLimits = localStorage.getItem('intern_forgot_reset_limits');
    if (savedLimits) {
      try {
        const limitsMap = JSON.parse(savedLimits);
        if (limitsMap[idVal.trim().toLowerCase()] === todayStr) {
          return true;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return false;
  };

  const markResetAttempt = (idVal: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const savedLimits = localStorage.getItem('intern_forgot_reset_limits');
    let limitsMap: Record<string, string> = {};
    if (savedLimits) {
      try {
        limitsMap = JSON.parse(savedLimits);
      } catch (e) {
        console.error(e);
      }
    }
    limitsMap[idVal.trim().toLowerCase()] = todayStr;
    localStorage.setItem('intern_forgot_reset_limits', JSON.stringify(limitsMap));
  };

  // Helper to sync newly generated password in registered users list
  const updateSavedUserPassword = (newPass: string) => {
    const idClean = identifier.trim().toLowerCase();
    const savedUsers = localStorage.getItem('intern_registered_users');
    let usersList = [];
    
    // Default mock users
    const defaultUsers = [
      {
        email: 'angamuthuganga0@gmail.com',
        phone: '9876543210',
        fullName: 'Ganga Angamuthu',
        password: 'password123'
      }
    ];

    if (savedUsers) {
      try {
        usersList = JSON.parse(savedUsers);
      } catch (e) {
        usersList = defaultUsers;
      }
    } else {
      usersList = defaultUsers;
    }

    let userFound = false;
    usersList = usersList.map((u: any) => {
      if (u.email.toLowerCase() === idClean || u.phone === idClean) {
        userFound = true;
        return { ...u, password: newPass };
      }
      return u;
    });

    if (!userFound) {
      const isEmail = idClean.includes('@');
      const newUser = {
        email: isEmail ? idClean : `user_${idClean}@example.com`,
        phone: isEmail ? '9876543210' : idClean,
        fullName: isEmail ? idClean.split('@')[0] : `User_${idClean}`,
        password: newPass
      };
      usersList.push(newUser);
    }

    localStorage.setItem('intern_registered_users', JSON.stringify(usersList));
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSandboxCode(null);

    const inputClean = identifier.trim();
    if (!inputClean) {
      setError(t('Please enter your registered email address or phone number.'));
      return;
    }

    const isEmail = inputClean.includes('@');
    const isPhone = /^[0-9+\s()-]{7,15}$/.test(inputClean);

    if (!isEmail && !isPhone) {
      setError(t('Please enter a valid email address or mobile phone number.'));
      return;
    }

    // 1. Daily rate-limiting restriction check
    if (checkDailyLimitExceeded(inputClean)) {
      setError(t('You can use this option only once per day.'));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: inputClean }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t('Failed to send verification code. Please try again later.'));
      }

      if (data.success) {
        setStep('verify');
        if (data.mode === 'sandbox') {
          setSandboxCode(data.otpBypass);
          setSuccessMsg(t('OTP generated successfully. (SMTP sandbox active, bypass code listed below).'));
        } else {
          setSuccessMsg(t('A high-security verification code has been dispatched.'));
        }
      } else {
        throw new Error(data.error || t('Failed to dispatch verification code.'));
      }
    } catch (err: any) {
      setError(err.message || t('An error occurred while sending code.'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpAndReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!otpCode.trim()) {
      setError(t('Please enter the verification code.'));
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), code: otpCode.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t('Verification failed. Incorrect or expired code.'));
      }

      if (data.success) {
        // Successful verification
        const initialPass = generateLettersOnlyPassword(passLength);
        setGeneratedPass(initialPass);
        setStep('success');
        setSuccessMsg(t('Your security verification was successful! Your password has been randomized.'));
        
        // Save limit
        markResetAttempt(identifier);
        
        // Save new password
        updateSavedUserPassword(initialPass);

        incrementResetAttempts();
        onResetSuccess(initialPass);
      } else {
        throw new Error(data.error || t('Verification failed. Incorrect or expired code.'));
      }
    } catch (err: any) {
      setError(err.message || t('An error occurred during verification.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="forgot_reset_container" className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 mx-auto my-8 relative overflow-hidden transition-all hover:shadow-2xl">
      {/* Visual Accent Bar */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600"></div>

      <div className="text-center mb-6">
        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-blue-100 shadow-sm shadow-blue-500/10">
          <span className="text-2xl">🔐</span>
        </div>
        <h2 className="text-xl font-extrabold text-slate-950 tracking-tight">
          {step === 'request' && t('Reset Password')}
          {step === 'verify' && t('Verify Security Code')}
          {step === 'success' && t('Password Reset Complete')}
        </h2>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          {step === 'request' && t('Enter your registered email address or phone number below. We will send you an OTP to authorize your password reset.')}
          {step === 'verify' && `${t('Please enter the verification code dispatched to')} ${identifier}.`}
          {step === 'success' && t('Your credentials have been updated securely. Below is your secure, randomized letters-only password.')}
        </p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-[11px] font-semibold mb-4 leading-relaxed animate-fade-in flex items-start gap-2">
          <span className="text-xs">⚠️</span>
          <span>{t(error)}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-[11px] font-semibold mb-4 leading-relaxed">
          🎉 {t(successMsg)}
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
              {t('Registered Email or Phone Number')}
            </label>
            <input
              type="text"
              required
              disabled={loading}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. angamuthuganga0@gmail.com or 9876543210"
              className="w-full px-3.5 py-2.5 bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
            />
            <p className="text-[10px] text-slate-400 font-semibold mt-1.5">
              💡 {t('You can use this option only once per day.')}
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-98 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            {loading ? t('Sending Code...') : t('Send Verification OTP')}
          </button>
        </form>
      )}

      {step === 'verify' && (
        <form onSubmit={handleVerifyOtpAndReset} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1 text-center">
              {t('Enter Verification Code')}
            </label>
            <input
              type="text"
              required
              disabled={loading}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 123456"
              className="w-full text-center tracking-widest text-lg font-black px-3.5 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/10 focus:bg-white focus:border-blue-500"
            />
          </div>

          {sandboxCode && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-3 text-center space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider block text-amber-700">{t('Sandbox Verification Code')}</span>
              <span className="font-mono text-base font-bold bg-white px-3 py-1 border border-amber-100 rounded-lg shadow-sm inline-block">
                {sandboxCode}
              </span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setStep('request');
                setError(null);
                setSuccessMsg(null);
              }}
              className="flex-1 border border-slate-200 hover:bg-slate-50 disabled:opacity-50 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-700 cursor-pointer"
            >
              {t('Back')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              {loading ? t('Verifying...') : t('Verify & Reset')}
            </button>
          </div>
        </form>
      )}

      {step === 'success' && (
        <div className="space-y-5">
          <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-5 text-center space-y-3">
            <span className="text-slate-400 text-[9px] uppercase font-bold tracking-widest block">
              {t('Randomized Letters-Only Password')}
            </span>
            <div className="flex items-center justify-center gap-2">
              <span className="font-mono text-lg font-black text-indigo-600 bg-white border border-slate-200/80 px-4 py-2 rounded-xl shadow-sm tracking-widest select-all">
                {generatedPass}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shadow-sm"
                title="Copy Password"
              >
                {copied ? '✅' : '📋'}
              </button>
            </div>
            
            {/* Interactive Password Length Controller */}
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span>{t('Password Length')}: {passLength}</span>
                <span>{t('Letters Only')}</span>
              </div>
              <input
                type="range"
                min="8"
                max="24"
                value={passLength}
                onChange={(e) => {
                  const newLen = parseInt(e.target.value);
                  setPassLength(newLen);
                  const pass = generateLettersOnlyPassword(newLen);
                  setGeneratedPass(pass);
                  updateSavedUserPassword(pass);
                }}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <button
              type="button"
              onClick={handleRegenerate}
              className="text-[10px] font-extrabold text-blue-600 hover:text-blue-800 uppercase tracking-wider block mx-auto mt-1"
            >
              🔄 {t('Generate New Letters-Only Password')}
            </button>

            <span className="block text-[10px] text-amber-600 font-bold uppercase tracking-tight leading-normal">
              🔑 {t('Contains only characters (A-Z, a-z) as requested!')}
            </span>
          </div>

          <button
            onClick={onBackToLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/10 cursor-pointer"
          >
            {t('Access Login with New Password')}
          </button>
        </div>
      )}

      {step !== 'success' && (
        <div className="mt-5 pt-4 border-t border-slate-100 text-center">
          <button
            onClick={onBackToLogin}
            disabled={loading}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 tracking-tight cursor-pointer disabled:opacity-50"
          >
            ← {t('Back to sign in')}
          </button>
        </div>
      )}
    </div>
  );
}
