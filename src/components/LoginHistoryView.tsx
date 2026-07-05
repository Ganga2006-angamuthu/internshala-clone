import React from 'react';
import { useTranslation } from 'react-i18next';
import { LoginAttempt } from '../types';

interface LoginHistoryViewProps {
  attempts: LoginAttempt[];
}

export default function LoginHistoryView({ attempts }: LoginHistoryViewProps) {
  const { t } = useTranslation();
  return (
    <div id="login-history-section" className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden max-w-5xl mx-auto">
      <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div>
          <h2 className="text-base font-bold text-slate-900">{t('Login Security History')}</h2>
          <p className="text-xs text-slate-500 mt-1">
            {t('Real-time tracking of browser access, operating systems, network IPs, and security policy rules.')}
          </p>
        </div>
        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100 uppercase tracking-tight">
          {t('Active Policies')}: 3
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-100">
              <th className="px-6 py-3">{t('Timestamp')}</th>
              <th className="px-6 py-3">{t('Browser Name')}</th>
              <th className="px-6 py-3">{t('Device / Operating System')}</th>
              <th className="px-6 py-3">{t('IP Address')}</th>
              <th className="px-6 py-3">{t('Status Result')}</th>
              <th className="px-6 py-3">{t('Context Details')}</th>
            </tr>
          </thead>
          <tbody className="text-xs font-medium text-slate-700 divide-y divide-slate-100">
            {attempts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                  {t('No login session records detected.')}
                </td>
              </tr>
            ) : (
              attempts.map((attempt) => (
                <tr key={attempt.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-[11px] text-slate-500">
                    {attempt.timestamp}
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-2">
                      <span className="text-sm">
                        {attempt.browser === 'Chrome' ? '🌐' : attempt.browser === 'Safari' ? '🧭' : '🦊'}
                      </span>
                      <span className="font-bold">{attempt.browser}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1.5 uppercase tracking-wide text-[10px] font-extrabold text-slate-500">
                      <span>{attempt.deviceType === 'mobile' ? '📱' : attempt.deviceType === 'laptop' ? '💻' : '🖥️'}</span>
                      <span>{attempt.os} ({t(attempt.deviceType)})</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-400">
                    {attempt.ipAddress}
                  </td>
                  <td className="px-6 py-4">
                    {attempt.status === 'success' && (
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 font-bold uppercase text-[9px] tracking-wider">
                        {t('Success')}
                      </span>
                    )}
                    {attempt.status === 'failed_otp' && (
                      <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 font-bold uppercase text-[9px] tracking-wider">
                        {t('Failed OTP Verification')}
                      </span>
                    )}
                    {attempt.status === 'failed_mobile_time_window' && (
                      <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 font-bold uppercase text-[9px] tracking-wider">
                        {t('Blocked (Time Out)')}
                      </span>
                    )}
                    {attempt.status === 'pending_otp' && (
                      <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 font-bold uppercase text-[9px] tracking-wider">
                        {t('Pending OTP')}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-[10px] text-slate-500 max-w-xs truncate font-medium">
                    {attempt.status === 'success' && t('Standard Session Approved.')}
                    {attempt.status === 'failed_otp' && t('Failed OTP verification from Chrome browser.')}
                    {attempt.status === 'failed_mobile_time_window' && (t(attempt.reason || 'Blocked: Mobile accessing outside 10:00 AM - 1:00 PM IST.'))}
                    {attempt.status === 'pending_otp' && t('Awaiting email authorization token.')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center sm:text-left leading-relaxed">
          {t('Active Environment Guardrails: Mobile Logins restricted to 10:00 - 13:00 IST only | Chrome requires Email OTP verification')}
        </div>
      </div>
    </div>
  );
}
