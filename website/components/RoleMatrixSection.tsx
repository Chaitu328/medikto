'use client';

import React from 'react';
import { Check, Minus } from 'lucide-react';
import { AnimatedNumber, InViewReveal } from './motion/MotionPrimitives';

export const RoleMatrixSection: React.FC = () => {
  const stats = [
    { value: 60, suffix: ' min', label: 'Confirmation action window per dose' },
    { value: 5, suffix: ' min', label: 'Hospital patient-link OTP expiry' },
    { value: 100, suffix: '%', label: 'Authenticated private file streaming' },
  ];

  const rows: {
    capability: string;
    patient: string | boolean;
    guardian: string | boolean;
    hospital: string | boolean;
  }[] = [
    {
      capability: 'Confirm or snooze daily doses',
      patient: true,
      guardian: 'View-only',
      hospital: 'View-only',
    },
    {
      capability: 'Upload selfie proof & vitals readings',
      patient: true,
      guardian: false,
      hospital: false,
    },
    {
      capability: 'View live adherence timeline & alerts',
      patient: true,
      guardian: true,
      hospital: 'Linked patients',
    },
    {
      capability: 'Download authenticated prescriptions & reports',
      patient: true,
      guardian: 'Invited only',
      hospital: 'While linked',
    },
    {
      capability: 'Revoke family or clinic access anytime',
      patient: true,
      guardian: false,
      hospital: false,
    },
  ];

  const renderCell = (val: string | boolean) => {
    if (val === true) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-50 text-[#0F766E] border border-emerald-200">
          <Check className="w-4 h-4" aria-label="Included" />
        </span>
      );
    }
    if (val === false) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-400">
          <Minus className="w-4 h-4" aria-label="Not permitted" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-xs font-bold text-[#006591]">
        {val}
      </span>
    );
  };

  return (
    <section
      id="roles-matrix"
      className="section-lazy py-20 lg:py-28 bg-[#F4F7FB] border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        {/* Bold Gradient Metrics Banner */}
        <InViewReveal>
          <div className="grid grid-cols-1 sm:grid-cols-3 rounded-[28px] bg-gradient-to-r from-[#050B14] via-[#0B1F36] to-[#004E70] text-white divide-y sm:divide-y-0 sm:divide-x divide-white/10 mb-14 shadow-[0_24px_60px_rgba(5,11,20,0.2)]">
            {stats.map((stat) => (
              <div key={stat.label} className="p-7 sm:p-9">
                <p className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-200 to-emerald-300 tracking-tight">
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-slate-300 mt-2.5 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </InViewReveal>

        <div className="max-w-2xl mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#006591] mb-2">
            ROLE BOUNDARIES
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Clear permissions for{' '}
            <span className="font-editorial italic font-normal text-[#006591]">
              every person
            </span>{' '}
            in the care circle.
          </h2>
        </div>

        <InViewReveal delay={0.08}>
          <div className="overflow-x-auto bg-white border border-slate-200/90 rounded-[24px] shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFD]">
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Capability
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                    Patient (App)
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                    Family Guardian
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-[#006591]">
                    Hospital Clinician
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {rows.map((row) => (
                  <tr key={row.capability} className="hover:bg-[#F8FAFD] transition-colors">
                    <td className="py-4 px-6 font-bold text-[#0F172A]">
                      {row.capability}
                    </td>
                    <td className="py-4 px-6">{renderCell(row.patient)}</td>
                    <td className="py-4 px-6">{renderCell(row.guardian)}</td>
                    <td className="py-4 px-6">{renderCell(row.hospital)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </InViewReveal>
      </div>
    </section>
  );
};
