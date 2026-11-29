'use client';

import React from 'react';
import { ArrowUpRight, Building2, KeyRound, ShieldCheck, Stethoscope } from 'lucide-react';
import { ADMIN_PORTAL_URL } from '../lib/siteConfig';

export const HospitalSection: React.FC = () => {
  const highlights = [
    {
      icon: KeyRound,
      title: '5-minute consented OTP linking',
      detail: 'Clinics connect only after a patient approves a short-lived OTP in their mobile app.',
    },
    {
      icon: ShieldCheck,
      title: 'Strict clinic isolation',
      detail: 'Each hospital sees only its actively linked patients — unlinking revokes access immediately.',
    },
    {
      icon: Stethoscope,
      title: 'Selfie & adherence oversight',
      detail: 'Review daily dose compliance, vitals trends, and clinical documents in one web portal.',
    },
  ];

  return (
    <section
      id="for-hospitals"
      className="py-20 lg:py-24 bg-[#0F172A] text-white border-b border-slate-800"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-sky-300 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>FOR HOSPITALS & CLINICS</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
              Continuous outpatient visibility between clinic visits.
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Partner hospitals get a dedicated web portal at{' '}
              <span className="text-white font-semibold">admin.medikto.com</span> to monitor medication adherence, inspect selfie confirmations, and view shared reports while respecting patient consent.
            </p>

            <div className="pt-2">
              <a
                href={ADMIN_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-lg bg-[#006591] hover:bg-[#0284c7] text-white font-semibold text-sm transition-colors"
              >
                <span>Open Hospital Admin Portal</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 text-sky-400 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{item.title}</h3>
                    <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
