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
      accent: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#0057B8]',
    },
    {
      number: '02',
      title: 'Confirm inside the 60-minute window',
      description:
        'Clear alarms fire on time. Confirm with one tap or optional selfie proof — confirmed doses lock immediately to stop accidental double dosing.',
      icon: BellRing,
      accent: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#0F766E]',
    },
    {
      number: '03',
      title: 'Family caregivers & doctors stay updated',
      description:
        'Trusted relatives see live dose confirmations and blood pressure/sugar trends without making stressful daily check-in calls.',
      icon: Users,
      accent: 'bg-[#F1F5F9] border-slate-200 text-[#0A2540]',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="section-lazy py-20 lg:py-28 bg-white text-[#0F172A] border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057B8] mb-3">
              HOW MEDIKTO WORKS
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#0F172A]">
              Designed around how{' '}
              <span className="font-editorial italic font-normal text-[#0057B8]">
                real families
              </span>{' '}
              manage care.
            </h2>
          </div>
          <p className="text-sm text-[#475569] max-w-sm leading-relaxed">
            Three deliberate steps that turn chaotic pillboxes into verified, calm daily routines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <InViewReveal key={step.number} delay={idx * 0.08}>
                <div className="h-full p-7 sm:p-8 rounded-3xl bg-[#FBFBF9] border border-slate-200/90 hover:border-[#0057B8]/40 hover:shadow-[0_14px_34px_rgba(15,23,42,0.06)] transition-all flex flex-col justify-between gap-8">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-200">
                      {step.number}
                    </span>
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${step.accent}`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#0F172A] mb-3 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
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
