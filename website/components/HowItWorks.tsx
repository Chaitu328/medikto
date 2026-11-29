'use client';

import React from 'react';
import { BellRing, ClipboardList, Users } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Add medicines or sync with your clinic',
      description:
        'Set morning, afternoon, or night timings in seconds — or approve a 5-minute OTP at a partnered clinic so prescriptions appear automatically.',
      icon: ClipboardList,
    },
    {
      number: '02',
      title: 'Confirm within the 60-minute action window',
      description:
        'When an alarm sounds, confirm with one tap or attach a quick selfie. Confirmed doses lock immediately so nobody accidentally double-doses.',
      icon: BellRing,
    },
    {
      number: '03',
      title: 'Family caregivers & doctors stay informed',
      description:
        'Trusted relatives see live dose confirmations and blood pressure/sugar logs without making awkward daily check-in phone calls.',
      icon: Users,
    },
  ];

  return (
    <section id="how-it-works" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-bold uppercase tracking-widest text-[#006591] mb-3">
            HOW MEDIKTO WORKS
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            Built around how real households manage daily medicines.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border border-slate-200 rounded-2xl divide-y md:divide-y-0 md:divide-x divide-slate-200 bg-[#FBFBF9]">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <span className="text-xs font-bold tracking-widest text-slate-400">
                      STEP {step.number}
                    </span>
                    <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#006591]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A] mb-3 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
