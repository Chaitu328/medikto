'use client';

import React from 'react';
import {
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { Medication, VitalMetric } from '../lib/types';

interface Props {
  medications: Medication[];
  vitals: VitalMetric[];
  onAffirmTaken: (id: string) => void;
  onOpenGetStarted: () => void;
  onOpenPreview: () => void;
  onOpenCalendar: () => void;
  streakDays: number;
}

export const HeroSection: React.FC<Props> = ({
  medications,
  vitals,
  onAffirmTaken,
  onOpenGetStarted,
  onOpenPreview,
  onOpenCalendar,
}) => {
  const bpVital = vitals.find((v) => v.category === 'bp') || { value: '120/78' };
  const sugarVital = vitals.find((v) => v.category === 'sugar') || { value: '96' };
  const activeDose = medications[1];

  return (
    <section
      id="home"
      className="pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/80 bg-[#FBFBF9]"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Editorial Copy & CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#006591] font-semibold text-xs mb-6 border border-slate-200">
              <ShieldCheck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              <span>Medication Schedule, Vitals & Family Care</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#0F172A] mb-6 leading-[1.08]">
              Never wonder if they{' '}
              <span className="text-[#006591]">took their medicine.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#475569] mb-8 max-w-xl leading-relaxed">
              Medikto keeps daily morning-to-night pill schedules on track, lets patients confirm each dose with an optional selfie, logs blood pressure and sugar readings, and updates family caregivers and doctors automatically.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-12">
              <button
                id="hero-get-started-btn"
                type="button"
                onClick={onOpenGetStarted}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-lg bg-[#006591] hover:bg-[#004E70] text-white font-semibold text-sm transition-colors"
              >
                <span>Request Early Access</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                id="hero-preview-btn"
                type="button"
                onClick={onOpenPreview}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-white text-[#0F172A] font-semibold text-sm border border-slate-300 hover:border-[#006591] hover:text-[#006591] transition-colors"
              >
                <PlayCircle className="w-4 h-4 text-[#006591]" aria-hidden="true" />
                <span>Watch Interactive Preview</span>
              </button>
            </div>

            {/* Architectural Capability Rail */}
            <div className="w-full max-w-xl grid grid-cols-1 sm:grid-cols-3 border border-slate-200 rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="p-4">
                <p className="text-base font-bold text-[#0F172A]">+91 OTP Login</p>
                <p className="text-xs text-[#64748B] mt-0.5">No passwords to forget</p>
              </div>
              <div className="p-4">
                <p className="text-base font-bold text-[#0F766E]">Selfie Proof</p>
                <p className="text-xs text-[#64748B] mt-0.5">Locks confirmed doses</p>
              </div>
              <div className="p-4">
                <p className="text-base font-bold text-[#006591]">5-Min Clinic OTP</p>
                <p className="text-xs text-[#64748B] mt-0.5">Consented hospital sync</p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Mobile Hardware Preview */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[360px] rounded-[34px] bg-[#0F172A] p-4 border border-slate-800 shadow-[0_24px_60px_rgba(15,23,42,0.16)]">
              {/* Speaker notch */}
              <div className="w-24 h-1.5 bg-slate-800 rounded-full mx-auto mb-5" />

              {/* Phone App Header */}
              <div className="flex justify-between items-center mb-4 px-1">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    TODAY&apos;S REGIMEN
                  </p>
                  <p className="text-white font-bold text-sm">Arthur Vance, 74</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/90 text-emerald-300 text-[11px] font-semibold border border-emerald-800/60">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  98% On-Time
                </span>
              </div>

              {/* Completed Dose Card */}
              <div className="bg-slate-900 rounded-2xl p-3.5 mb-3 border border-slate-800">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    TAKEN • 08:05 AM
                  </span>
                  <span className="text-slate-400 text-[11px]">08:00 AM</span>
                </div>
                <p className="text-white text-sm font-bold">Atorvastatin 20mg</p>
                <p className="text-slate-400 text-xs mt-0.5 mb-2.5">1 tablet after breakfast</p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    Selfie proof verified
                  </span>
                  <span className="text-emerald-400 font-semibold">Synced to Sarah</span>
                </div>
              </div>

              {/* Interactive Upcoming Dose Card */}
              {activeDose && (
                <div className="bg-slate-900 rounded-2xl p-3.5 mb-3 border border-sky-500/40">
                  <div className="flex justify-between items-center mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        activeDose.status === 'taken'
                          ? 'text-emerald-400'
                          : 'text-sky-400'
                      }`}
                    >
                      {activeDose.status === 'taken' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {activeDose.status === 'taken' ? 'CONFIRMED' : 'ACTION WINDOW OPEN'}
                    </span>
                    <span className="text-sky-300 text-[11px] font-semibold">
                      {activeDose.scheduledTime}
                    </span>
                  </div>
                  <p className="text-white text-sm font-bold">
                    {activeDose.name} {activeDose.dosage}
                  </p>
                  <p className="text-slate-400 text-xs mt-0.5 mb-3">
                    {activeDose.instructions}
                  </p>

                  {activeDose.status === 'taken' ? (
                    <div className="w-full py-2 rounded-lg bg-emerald-950 text-emerald-300 text-xs font-semibold text-center border border-emerald-800 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Confirmed Taken</span>
                    </div>
                  ) : (
                    <button
                      id="affirm-hero-dose"
                      type="button"
                      onClick={() => onAffirmTaken(activeDose.id)}
                      className="w-full py-2.5 rounded-lg bg-[#006591] hover:bg-[#0284c7] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Mark Dose Taken</span>
                    </button>
                  )}
                </div>
              )}

              {/* Compact Vitals Snapshot Strip */}
              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Blood Pressure
                  </span>
                  <span className="text-white font-bold text-sm">{bpVital.value} mmHg</span>
                </div>
                <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Fasting Sugar
                  </span>
                  <span className="text-white font-bold text-sm">{sugarVital.value} mg/dL</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenCalendar}
                className="w-full py-2 text-center text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View 30-Day Adherence Log</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
