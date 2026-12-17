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
      className="relative overflow-hidden bg-[#FBFBF9] text-[#0F172A] pt-12 pb-20 lg:pt-16 lg:pb-24 border-b border-slate-200/80"
    >
      {/* Subtle warm editorial tint aligned with Medikto clinical blue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 55% at 85% 15%, rgba(0, 87, 184, 0.06) 0%, rgba(251, 251, 249, 0) 70%), radial-gradient(45% 45% at 10% 85%, rgba(15, 118, 110, 0.04) 0%, rgba(251, 251, 249, 0) 70%)',
        }}
      />

      <div className="relative z-10 w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: High-Contrast Editorial Clinical Typography */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#0057B8] font-semibold text-xs mb-7">
              <ShieldCheck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              <span>Clinical-Grade Medication & Family Care</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-[4.1rem] font-extrabold tracking-tight text-[#0F172A] mb-6 leading-[1.04]">
              Never wonder if they{' '}
              <span className="font-editorial italic font-normal text-[#0057B8]">
                took their medicine.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#475569] mb-9 max-w-xl leading-relaxed">
              Medikto brings calm certainty to daily pill schedules — with selfie dose confirmation, live blood pressure and glucose tracking, and automatic updates for family caregivers and partner hospitals.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-10">
              <button
                id="hero-get-started-btn"
                type="button"
                onClick={onOpenGetStarted}
                className="inline-flex items-center justify-center gap-2 h-13 py-3.5 px-7 rounded-full bg-[#0057B8] hover:bg-[#004494] text-white font-bold text-sm shadow-[0_10px_24px_rgba(0,87,184,0.22)] transition-all"
              >
                <span>Request Early Access</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                id="hero-preview-btn"
                type="button"
                onClick={onOpenPreview}
                className="inline-flex items-center justify-center gap-2 h-13 py-3.5 px-6 rounded-full bg-white hover:bg-slate-50 text-[#0F172A] font-semibold text-sm border border-slate-200 shadow-sm transition-all"
              >
                <PlayCircle className="w-4 h-4 text-[#0057B8]" aria-hidden="true" />
                <span>Watch Interactive Preview</span>
              </button>
            </div>

            {/* Crisp Clinical Capability Strip */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
                <p className="text-sm font-bold text-[#0F172A]">+91 OTP Sign-In</p>
                <p className="text-xs text-[#64748B] mt-1">Zero passwords to remember</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
                <p className="text-sm font-bold text-[#0F766E]">Selfie Proof Lock</p>
                <p className="text-xs text-[#64748B] mt-1">Prevents double dosing</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
                <p className="text-sm font-bold text-[#0057B8]">5-Min Clinic OTP</p>
                <p className="text-xs text-[#64748B] mt-1">Patient-consented sync</p>
              </div>
            </div>
          </div>

          {/* Right: Bright, Natural Editorial Photograph with Crisp Frosted Light Telemetry */}
          <div className="lg:col-span-6">
            <InViewReveal>
              <div className="relative rounded-[32px] overflow-hidden border border-slate-200/90 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.10)]">
                {/* Warm Sunlit Hero Photograph — full natural clarity, no dark scrim */}
                <div className="relative h-[500px] sm:h-[550px] w-full">
                  <Image
                    src="/images/hero-morning-care.jpg"
                    alt="Smiling older gentleman at a sunlit morning table beside his smartphone and pill organizer"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-top"
                  />
                  {/* Subtle light bottom gradient solely to ground the floating cards */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-900/20 via-slate-900/5 to-transparent"
                  />

                  {/* Top Floating Vitals Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <div className="glass-light rounded-full px-3.5 py-2 flex items-center gap-2">
                      <HeartPulse className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                      <span className="text-xs font-bold text-[#0F172A]">
                        BP {bpVital.value}{' '}
                        <span className="text-[#64748B] font-medium">mmHg</span>
                      </span>
                    </div>
                    <div className="glass-light rounded-full px-3.5 py-2 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#0057B8]" aria-hidden="true" />
                      <span className="text-xs font-bold text-[#0F172A]">
                        Sugar {sugarVital.value}{' '}
                        <span className="text-[#64748B] font-medium">mg/dL</span>
                      </span>
                    </div>
                  </div>

                  {/* Bottom Integrated Interactive Dose Control */}
                  <div className="absolute bottom-4 left-4 right-4 space-y-2.5">
                    {/* Morning Completed Pill */}
                    <div className="glass-light rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#0F766E] flex items-center justify-center shrink-0">
                          <Camera className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#0F172A]">Atorvastatin 20mg</p>
                          <p className="text-[11px] text-[#0F766E] font-semibold">
                            Selfie verified at 08:05 AM • Synced to Sarah
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" aria-hidden="true" />
                    </div>

                    {/* Active Upcoming Dose Card */}
                    {activeDose && (
                      <div className="glass-light rounded-2xl p-4 border border-[#BFDBFE]/80">
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                              activeDose.status === 'taken' ? 'text-[#0F766E]' : 'text-[#0057B8]'
                            }`}
                          >
                            {activeDose.status === 'taken' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {activeDose.status === 'taken' ? 'Confirmed Taken' : 'Next Dose Due'}
                          </span>
                          <span className="text-xs font-bold text-[#0F172A] bg-[#F1F5F9] px-2.5 py-0.5 rounded-full">
                            {activeDose.scheduledTime}
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-base font-extrabold text-[#0F172A]">
                              {activeDose.name}{' '}
                              <span className="font-semibold text-[#475569]">
                                {activeDose.dosage}
                              </span>
                            </p>
                            <p className="text-xs text-[#64748B] mt-0.5">
                              {activeDose.instructions}
                            </p>
                          </div>

                          {activeDose.status === 'taken' ? (
                            <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#ECFDF5] text-[#0F766E] border border-[#A7F3D0] text-xs font-bold shrink-0">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              Confirmed Taken
                            </span>
                          ) : (
                            <button
                              id="affirm-hero-dose"
                              type="button"
                              onClick={() => onAffirmTaken(activeDose.id)}
                              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0057B8] hover:bg-[#004494] text-white text-xs font-bold shadow-[0_6px_16px_rgba(0,87,184,0.25)] transition-all shrink-0"
                            >
                              <Check className="w-4 h-4" aria-hidden="true" />
                              Mark Dose Taken
                            </button>
                          )}
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                          <span className="text-[11px] font-medium text-[#64748B]">
                            14-day unbroken adherence streak
                          </span>
                          <button
                            type="button"
                            onClick={onOpenCalendar}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0057B8] hover:text-[#004494] transition-colors"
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
