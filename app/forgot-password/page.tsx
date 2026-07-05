'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import ForgotReset from '../../src/components/ForgotReset';
import '../../src/i18n'; // Ensure translation engine is initialized

export default function ForgotPasswordPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-center items-center p-6 relative">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-blue-50/40 to-transparent -z-10"></div>
      
      <div className="w-full max-w-md flex flex-col items-center">
        {/* Branding header */}
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-base shadow-sm">
            I
          </div>
          <span className="text-sm font-black text-slate-800 tracking-tight uppercase">Intern Area</span>
        </div>

        <ForgotReset
          onBackToLogin={() => {
            router.push('/');
          }}
          onResetSuccess={(newPass) => {
            console.log("Password reset successfully via dedicated route:", newPass);
          }}
          resetAttemptsToday={0}
          incrementResetAttempts={() => {}}
        />
        
        <p className="text-center text-[11px] text-slate-400 font-bold mt-8">
          &copy; 2026 Intern Area Careers. All rights secured.
        </p>
      </div>
    </div>
  );
}
