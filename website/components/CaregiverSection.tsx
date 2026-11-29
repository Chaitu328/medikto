'use client';

import React from 'react';
import Image from 'next/image';
import {
  Bell,
  CheckCircle2,
  Eye,
  HeartPulse,
  Lock,
  Smartphone,
} from 'lucide-react';
import { CaregiverAlert } from '../lib/types';
import { InViewReveal } from './motion/MotionPrimitives';

interface Props {
  alerts: CaregiverAlert[];
  onOpenProfile: () => void;
}

export const CaregiverSection: React.FC<Props> = ({ alerts, onOpenProfile }) => {
  const seniorPillars = [
    {
      icon: Eye,
      title: 'Senior-first readability',
      detail: 'High-contrast labels, clear dose badges, and large tap targets designed for aging eyes.',
    },
    {
      icon: Lock,
      title: 'Read-only guardian access',
      detail: 'Family members monitor schedules and reports without risking accidental prescription edits.',
    },
    {
      icon: Smartphone,
      title: 'Works from any city',
      detail: 'Check whether parents in another city confirmed their morning tablets before your workday starts.',
    },
  ];

  return (
    <section
      id="for-caretakers"
      className="section-lazy py-20 lg:py-28 bg-white border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Caregiver & Senior Value */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#006591] mb-3">
                FOR FAMILIES & SENIORS
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-[1.08]">
                Peace of mind for families.{' '}
                <span className="font-editorial italic font-normal text-[#006591]">
                  Dignity for parents.
                </span>
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Instead of calling twice a day to ask &ldquo;Did you take your tablet?&rdquo;, patients invite their daughter, son, or caretaker as a read-only Guardian. Updates arrive automatically when doses are confirmed or missed.
            </p>

            <div className="space-y-3.5 pt-1">
              {seniorPillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-[#F4F7FB] border border-slate-200/80"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006591] to-[#0EA5E9] text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">{item.title}</h3>
                      <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex items-center justify-center h-12 px-7 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-md"
            >
              Invite Family Caregivers
            </button>
          </div>

          {/* Right: Oura-style Lifestyle Spread + Glass Activity Feed */}
          <div className="lg:col-span-7 space-y-6">
            <InViewReveal>
              <div className="relative rounded-[28px] overflow-hidden border border-slate-200 shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
                <Image
                  src="/images/family-caregiver-sync.jpg"
                  alt="Daughter checking her father's medication confirmation calmly on her smartphone at her desk"
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="w-full h-[270px] sm:h-[310px] object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#050B14]/80 via-transparent to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 glass-dark rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-semibold text-white">
                      Sarah received instant confirmation: Arthur took morning Atorvastatin 20mg
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                    08:05 AM
                  </span>
                </div>
              </div>
            </InViewReveal>

            <InViewReveal delay={0.08}>
              <div className="rounded-[28px] border border-slate-200 bg-[#F8FAFD] overflow-hidden shadow-sm">
                <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Bell className="w-4 h-4 text-[#006591]" aria-hidden="true" />
                    <span className="text-sm font-bold text-[#0F172A]">
                      Guardian Live Activity Feed
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#0F766E] bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    Patient: Arthur Vance
                  </span>
                </div>

                <div className="p-6 space-y-3" id="caregiver-alerts-feed">
                  {alerts.slice(0, 5).map((alert) => (
                    <div
                      key={alert.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200/90 flex items-start justify-between gap-4 shadow-xs"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                            alert.status === 'confirmed'
                              ? 'bg-emerald-50 text-[#0F766E] border border-emerald-200'
                              : 'bg-sky-50 text-[#006591] border border-sky-200'
                          }`}
                        >
                          {alert.status === 'confirmed' ? (
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <HeartPulse className="w-4 h-4" aria-hidden="true" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#0F172A]">{alert.title}</p>
                          <p className="text-xs text-[#475569] mt-0.5">{alert.description}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                        {alert.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </InViewReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
