'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BellRing, Camera, CheckCircle2, Moon, Sun, Sunrise } from 'lucide-react';
import { InViewReveal } from './motion/MotionPrimitives';

export const DayInLifeSection: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const moments = [
    {
      time: '08:00 AM',
      period: 'Morning',
      title: 'Breakfast medications without guesswork',
      description:
        'A gentle chime and clear card prompt Atorvastatin 20mg right after morning tea. One tap confirms intake at 08:05 AM with optional selfie proof.',
      badge: 'Selfie Verified • Window Locked',
      metricLabel: 'Morning BP',
      metricValue: '120 / 78 mmHg',
      statusText: 'Synced quietly to Sarah',
      icon: Sunrise,
      gradient: 'from-[#006591] via-[#0369A1] to-[#0F766E]',
    },
    {
      time: '01:00 PM',
      period: 'Afternoon',
      title: 'Lunch dose & 60-minute action window',
      description:
        'Metformin HCl 500mg opens a focused 60-minute confirmation window. If delayed, a polite follow-up reminder fires before notifying family.',
      badge: '60-Min Action Window',
      metricLabel: 'Blood Glucose',
      metricValue: '96 mg/dL',
      statusText: 'Fasting & post-meal logged',
      icon: Sun,
      gradient: 'from-[#0369A1] via-[#0284C7] to-[#0EA5E9]',
    },
    {
      time: '08:00 PM',
      period: 'Night',
      title: 'Bedtime wrap-up synced to family & clinic',
      description:
        'Amlodipine 5mg and an evening check close out the day. Family guardians see an all-green adherence ring from any city — zero awkward check-in calls.',
      badge: '100% Daily Adherence',
      metricLabel: 'Active Streak',
      metricValue: '14 Days',
      statusText: 'Ready for next doctor visit',
      icon: Moon,
      gradient: 'from-[#0F172A] via-[#1E293B] to-[#006591]',
    },
  ];

  const active = moments[selectedIdx];
  const ActiveIcon = active.icon;

  return (
    <section
      id="day-in-life"
      className="section-lazy py-20 lg:py-28 bg-[#F4F7FB] border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Interactive Chronological Selector */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#006591] mb-3">
                A DAY WITH MEDIKTO
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-[1.1]">
                Quiet certainty from{' '}
                <span className="font-editorial italic font-normal text-[#006591]">
                  sunrise to bedtime.
                </span>
              </h2>
            </div>

            <div className="space-y-3">
              {moments.map((moment, idx) => {
                const Icon = moment.icon;
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={moment.time}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                      isSelected
                        ? 'bg-white border-[#006591] shadow-[0_12px_32px_rgba(0,101,145,0.12)]'
                        : 'bg-white/60 border-slate-200/90 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#006591] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#006591] uppercase tracking-wider">
                          {moment.time} • {moment.period}
                        </span>
                      </div>
                      <p className="text-base font-bold text-[#0F172A] mt-1">
                        {moment.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Dynamic Rich Visual Telemetry Panel */}
          <div className="lg:col-span-7">
            <InViewReveal>
              <motion.div
                key={active.time}
                initial={shouldReduceMotion ? false : { opacity: 0.6, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={`rounded-[32px] p-8 sm:p-10 text-white bg-gradient-to-br ${active.gradient} shadow-[0_24px_70px_rgba(15,23,42,0.22)] relative overflow-hidden`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-bold backdrop-blur-md">
                    <ActiveIcon className="w-4 h-4" aria-hidden="true" />
                    {active.time} — {active.period} Routine
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 border border-white/15 text-xs font-semibold">
                    <BellRing className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                    {active.badge}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-4 max-w-xl">
                  {active.title}
                </h3>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-8 max-w-xl">
                  {active.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-black/25 border border-white/15 backdrop-blur-md">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/70 block">
                      {active.metricLabel}
                    </span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-white mt-1 block">
                      {active.metricValue}
                    </span>
                  </div>
                  <div className="p-5 rounded-2xl bg-black/25 border border-white/15 backdrop-blur-md flex flex-col justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/70 block">
                      Live Care Sync
                    </span>
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-300 mt-2">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      {active.statusText}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-white/15 flex items-center gap-2 text-xs text-white/80">
                  <Camera className="w-4 h-4 text-sky-200" aria-hidden="true" />
                  <span>Confirmed doses lock automatically to prevent accidental double dosing.</span>
                </div>
              </motion.div>
            </InViewReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
