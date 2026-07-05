import React from 'react';
import { useTranslation } from 'react-i18next';

interface SimulatorPanelProps {
  simulatedHour: number;
  setSimulatedHour: (hour: number) => void;
  deviceType: 'desktop' | 'laptop' | 'mobile';
  setDeviceType: (device: 'desktop' | 'laptop' | 'mobile') => void;
  friendsCount: number;
  setFriendsCount: (count: number) => void;
  lastSentOtp: string | null;
  otpReason: string | null;
  resetPasswordSuccess: string | null;
}

export default function SimulatorPanel({
  simulatedHour,
  setSimulatedHour,
  deviceType,
  setDeviceType,
  friendsCount,
  setFriendsCount,
  lastSentOtp,
  otpReason,
  resetPasswordSuccess
}: SimulatorPanelProps) {
  const { t } = useTranslation();

  const formatHour = (hour: number) => {
    if (hour === 10) return t("10:30 AM (Payments Open / Mobile Login Open)");
    if (hour === 12) return t("12:15 PM (Payments Closed / Mobile Login Open)");
    return t("3:30 PM (Payments Closed / Mobile Login Blocked)");
  };

  return (
    <div id="simulator-panel" className="bg-slate-900 border-t border-slate-800 p-4 text-white text-xs select-none">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left column: Controls */}
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-400 uppercase tracking-wider text-[10px]">{t('Control Console')}:</span>
          </div>

          {/* Simulated IST Time */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400">{t('Simulated Time (IST)')}:</span>
            <select
              value={simulatedHour}
              onChange={(e) => setSimulatedHour(Number(e.target.value))}
              className="bg-slate-800 text-amber-300 font-bold px-2 py-1 rounded border border-slate-700 outline-none cursor-pointer"
            >
              <option value={10}>{formatHour(10)}</option>
              <option value={12}>{formatHour(12)}</option>
              <option value={15}>{formatHour(15)}</option>
            </select>
          </div>

          {/* Emulated Device */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400">{t('Device Type')}:</span>
            <div className="inline-flex rounded-md shadow-sm">
              {(['desktop', 'laptop', 'mobile'] as const).map((device) => (
                <button
                  key={device}
                  type="button"
                  onClick={() => setDeviceType(device)}
                  className={`px-3 py-1 text-[11px] font-bold uppercase transition-colors first:rounded-l-md last:rounded-r-md border border-slate-700 -ml-px ${
                    deviceType === device
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {t(device)}
                </button>
              ))}
            </div>
          </div>

          {/* Connections / Friends count */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400">{t('Connection Limit (Friends)')}:</span>
            <select
              value={friendsCount}
              onChange={(e) => setFriendsCount(Number(e.target.value))}
              className="bg-slate-800 text-emerald-400 font-bold px-2 py-1 rounded border border-slate-700 outline-none cursor-pointer"
            >
              <option value={0}>{t('0 Friends (Blocked Posting)')}</option>
              <option value={1}>{t('1 Friend (1 Post / Day)')}</option>
              <option value={2}>{t('2 Friends (2 Posts / Day)')}</option>
              <option value={12}>{t('12 Friends (Unlimited Posts)')}</option>
            </select>
          </div>
        </div>

        {/* Right column: Out-of-band Message Inbox */}
        <div className="w-full md:w-auto flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-lg p-2.5">
          <span className="text-xl">✉️</span>
          <div className="flex-1 min-w-[240px]">
            <p className="font-semibold text-slate-300 text-[10px] uppercase tracking-wider">{t('Simulated Message Box')}</p>
            {lastSentOtp ? (
              <p className="text-blue-300 font-mono text-[11px] mt-0.5">
                {t('Otp for')} <span className="text-amber-300 font-semibold">{t(otpReason || '')}</span>:{" "}
                <span className="bg-slate-900 border border-slate-700 px-2 py-0.5 rounded font-bold text-white tracking-widest text-xs">
                  {lastSentOtp}
                </span>
              </p>
            ) : resetPasswordSuccess ? (
              <p className="text-emerald-300 font-mono text-[11px] mt-0.5">
                {t('New Generated PW')}: <span className="bg-slate-900 px-1.5 py-0.5 rounded font-bold text-white">{resetPasswordSuccess}</span>
              </p>
            ) : (
              <p className="text-slate-500 text-[11px] italic mt-0.5">{t('No active simulated codes sent yet.')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
