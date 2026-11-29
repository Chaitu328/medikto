'use client';

import React from 'react';
import {
  Bell,
  CheckCircle2,
  Eye,
  HeartPulse,
  Lock,
  Smartphone,
} from 'lucide-react';
import { CaregiverAlert } from '../lib/types';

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
      className="py-20 lg:py-24 bg-white border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Caregiver & Senior Value */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#006591] mb-3">
                FOR FAMILIES & SENIORS
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
                Peace of mind for families. Dignity for parents.
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Instead of calling twice a day to ask &ldquo;Did you take your tablet?&rdquo;, patients invite their daughter, son, or caretaker as a read-only Guardian. Updates arrive automatically when doses are confirmed or missed.
            </p>

            <div className="space-y-4 pt-2">
              {seniorPillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 p-4 rounded-xl bg-[#FBFBF9] border border-slate-200"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#006591] shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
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
              className="inline-flex items-center justify-center h-11 px-6 rounded-lg border border-slate-300 bg-white text-[#0F172A] hover:border-[#006591] hover:text-[#006591] font-semibold text-xs transition-colors"
            >
              Invite Family Caregivers
            </button>
          </div>

          {/* Right: Live Caregiver Alert Timeline */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-[#FBFBF9] overflow-hidden">
              <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-[#006591]" aria-hidden="true" />
                  <span className="text-sm font-bold text-[#0F172A]">
                    Guardian Live Activity Feed
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#0F766E] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Patient: Arthur Vance
                </span>
              </div>

              <div className="p-6 space-y-3" id="caregiver-alerts-feed">
                {alerts.slice(0, 5).map((alert) => (
                  <div
                    key={alert.id}
                    className="p-4 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          alert.status === 'confirmed'
                            ? 'bg-emerald-50 text-[#0F766E]'
                            : 'bg-sky-50 text-[#006591]'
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
                    <span className="text-[11px] font-medium text-slate-400 shrink-0">
                      {alert.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
