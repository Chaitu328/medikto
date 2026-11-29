'use client';

import React from 'react';
import Image from 'next/image';
import {
  Activity,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  HeartPulse,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { Medication, VitalMetric } from '../lib/types';
import { InViewReveal } from './motion/MotionPrimitives';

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
      className="relative overflow-hidden bg-[#050B14] text-white pt-14 pb-24 lg:pt-20 lg:pb-28"
    >
      {/* Subtle Apple Health / Oura atmospheric lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 75% 25%, rgba(14, 165, 233, 0.22) 0%, rgba(0, 101, 145, 0.08) 45%, rgba(5, 11, 20, 0) 100%), radial-gradient(45% 45% at 15% 80%, rgba(16, 185, 129, 0.14) 0%, rgba(5, 11, 20, 0) 75%)',
        }}
      />

      <div className="relative z-10 w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Dramatic Oura-inspired Editorial Typography */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-sky-300 font-semibold text-xs mb-7 backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Clinical-Grade Medication & Family Care</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-[4.1rem] font-extrabold tracking-tight text-white mb-6 leading-[1.03]">
              Never wonder if they{' '}
              <span className="font-editorial italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#38BDF8] via-[#7DD3FC] to-[#34D399]">
                took their medicine.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 mb-9 max-w-xl leading-relaxed">
              Medikto brings calm certainty to daily pill schedules — with selfie dose confirmation, live blood pressure and glucose tracking, and automatic updates for family caregivers and partner hospitals.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-12">
              <button
                id="hero-get-started-btn"
                type="button"
                onClick={onOpenGetStarted}
                className="inline-flex items-center justify-center gap-2 h-13 py-3.5 px-7 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#006591] hover:from-[#38BDF8] hover:to-[#0284C7] text-white font-bold text-sm shadow-[0_12px_36px_rgba(14,165,233,0.4)] transition-all"
              >
                <span>Request Early Access</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                id="hero-preview-btn"
                type="button"
                onClick={onOpenPreview}
                className="inline-flex items-center justify-center gap-2 h-13 py-3.5 px-6 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/15 backdrop-blur-md transition-all"
              >
                <PlayCircle className="w-4 h-4 text-sky-300" aria-hidden="true" />
                <span>Watch Interactive Preview</span>
              </button>
            </div>

            {/* Luminous Glass Capability Strip */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
                <p className="text-sm font-bold text-white">+91 OTP Sign-In</p>
                <p className="text-xs text-slate-400 mt-1">Zero passwords to remember</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
                <p className="text-sm font-bold text-emerald-300">Selfie Proof Lock</p>
                <p className="text-xs text-slate-400 mt-1">Prevents double dosing</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md">
                <p className="text-sm font-bold text-sky-300">5-Min Clinic OTP</p>
                <p className="text-xs text-slate-400 mt-1">Patient-consented sync</p>
              </div>
            </div>
          </div>

          {/* Right: Cinematic Full-Height Visual Showcase with Integrated Glass Telemetry */}
          <div className="lg:col-span-6">
            <InViewReveal>
              <div className="relative rounded-[32px] overflow-hidden border border-white/15 bg-[#0B1524] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
                {/* Bespoke Hero Editorial Photograph */}
                <div className="relative h-[490px] sm:h-[540px] w-full">
                  <Image
                    src="/images/hero-morning-care.jpg"
                    alt="Smiling older gentleman at a sunlit morning table beside his smartphone and pill organizer"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  {/* Rich dark gradient scrim for crisp glass readability */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#050B14] via-[#050B14]/55 to-[#050B14]/20"
                  />

                  {/* Top Floating Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <div className="glass-dark rounded-full px-3.5 py-2 flex items-center gap-2">
                      <HeartPulse className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <span className="text-xs font-bold text-white">
                        BP {bpVital.value} <span className="text-slate-400 font-medium">mmHg</span>
                      </span>
                    </div>
                    <div className="glass-dark rounded-full px-3.5 py-2 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-sky-400" aria-hidden="true" />
                      <span className="text-xs font-bold text-white">
                        Sugar {sugarVital.value} <span className="text-slate-400 font-medium">mg/dL</span>
                      </span>
                    </div>
                  </div>

                  {/* Bottom Integrated Interactive Dose Control */}
                  <div className="absolute bottom-4 left-4 right-4 space-y-3">
                    {/* Morning Completed Pill */}
                    <div className="glass-dark rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
                          <Camera className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Atorvastatin 20mg</p>
                          <p className="text-[11px] text-emerald-300 font-medium">
                            Selfie verified at 08:05 AM • Synced to Sarah
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                    </div>

                    {/* Active Upcoming Dose Card */}
                    {activeDose && (
                      <div className="glass-dark rounded-2xl p-4 border border-sky-400/30">
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                              activeDose.status === 'taken' ? 'text-emerald-300' : 'text-sky-300'
                            }`}
                          >
                            {activeDose.status === 'taken' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {activeDose.status === 'taken' ? 'Confirmed Taken' : 'Next Dose Due'}
                          </span>
                          <span className="text-xs font-bold text-white bg-white/10 px-2.5 py-0.5 rounded-full">
                            {activeDose.scheduledTime}
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-base font-extrabold text-white">
                              {activeDose.name}{' '}
                              <span className="font-semibold text-slate-300">
                                {activeDose.dosage}
                              </span>
                            </p>
                            <p className="text-xs text-slate-300 mt-0.5">
                              {activeDose.instructions}
                            </p>
                          </div>

                          {activeDose.status === 'taken' ? (
                            <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-xs font-bold shrink-0">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              Confirmed Taken
                            </span>
                          ) : (
                            <button
                              id="affirm-hero-dose"
                              type="button"
                              onClick={() => onAffirmTaken(activeDose.id)}
                              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:from-[#38BDF8] hover:to-[#0EA5E9] text-white text-xs font-bold shadow-[0_8px_24px_rgba(14,165,233,0.45)] transition-all shrink-0"
                            >
                              <Check className="w-4 h-4" aria-hidden="true" />
                              Mark Dose Taken
                            </button>
                          )}
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
                          <span className="text-[11px] text-slate-400">
                            14-day unbroken adherence streak
                          </span>
                          <button
                            type="button"
                            onClick={onOpenCalendar}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-sky-200 transition-colors"
                          >
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>30-Day Log</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </InViewReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
