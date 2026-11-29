'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowUpRight, Building2, KeyRound, ShieldCheck, Stethoscope } from 'lucide-react';
import { ADMIN_PORTAL_URL } from '../lib/siteConfig';
import { InViewReveal } from './motion/MotionPrimitives';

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
      className="section-lazy py-20 lg:py-28 bg-gradient-to-b from-[#050B14] via-[#08192C] to-[#050B14] text-white border-b border-white/10"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-sky-300 text-xs font-bold">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>FOR HOSPITALS & CLINICS</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              Continuous outpatient visibility{' '}
              <span className="font-editorial italic font-normal text-sky-300">
                between visits.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Partner hospitals get a dedicated web portal at{' '}
              <span className="text-white font-bold">admin.medikto.com</span> to monitor medication adherence, inspect selfie confirmations, and view shared reports while respecting patient consent.
            </p>

            <div className="space-y-3 pt-1">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-start gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/25 text-sky-300 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.title}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <a
                href={ADMIN_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#006591] hover:from-[#38BDF8] hover:to-[#0284C7] text-white font-bold text-sm shadow-[0_10px_30px_rgba(14,165,233,0.35)] transition-all"
              >
                <span>Open Hospital Admin Portal</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <InViewReveal>
              <div className="relative rounded-[32px] overflow-hidden border border-white/15 bg-slate-900 shadow-[0_28px_80px_rgba(0,0,0,0.55)]">
                <Image
                  src="/images/clinic-doctor-tablet.jpg"
                  alt="Doctor in a bright modern clinic reviewing outpatient medication adherence charts on a tablet"
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="w-full h-[380px] sm:h-[460px] object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050B14]/85 via-transparent to-transparent"
                />
                <div className="absolute bottom-5 left-5 right-5 glass-dark rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                      Clinician Portal Live
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Tenant-isolated outpatient adherence & vitals review
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-xs font-bold shrink-0">
                    Active
                  </span>
                </div>
              </div>
            </InViewReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
