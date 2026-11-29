'use client';

import React from 'react';
import { BellRing, ClipboardList, Users } from 'lucide-react';
import { InViewReveal } from './motion/MotionPrimitives';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Add medicines or sync with your clinic',
      description:
        'Set morning, afternoon, and night schedules in seconds — or approve a 5-minute OTP at a partner clinic so prescriptions sync automatically.',
      icon: ClipboardList,
      accent: 'from-sky-500/20 to-sky-500/5 border-sky-500/25 text-sky-300',
    },
    {
      number: '02',
      title: 'Confirm inside the 60-minute window',
      description:
        'Clear alarms fire on time. Confirm with one tap or optional selfie proof — confirmed doses lock immediately to stop accidental double dosing.',
      icon: BellRing,
      accent: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/25 text-emerald-300',
    },
    {
      number: '03',
      title: 'Family caregivers & doctors stay updated',
      description:
        'Trusted relatives see live dose confirmations and blood pressure/sugar trends without making stressful daily check-in calls.',
      icon: Users,
      accent: 'from-indigo-500/20 to-indigo-500/5 border-indigo-500/25 text-indigo-300',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="section-lazy py-20 lg:py-28 bg-[#081221] text-white border-t border-white/10"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400 mb-3">
              HOW MEDIKTO WORKS
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              Designed around how{' '}
              <span className="font-editorial italic font-normal text-sky-300">
                real families
              </span>{' '}
              manage care.
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            Three deliberate steps that turn chaotic pillboxes into verified, calm daily routines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <InViewReveal key={step.number} delay={idx * 0.08}>
                <div className="h-full p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/10 hover:border-sky-400/40 transition-colors flex flex-col justify-between gap-8">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-extrabold tracking-tight text-white/15">
                      {step.number}
                    </span>
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br border flex items-center justify-center ${step.accent}`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-3 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </InViewReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
