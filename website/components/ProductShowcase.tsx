'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  FolderLock,
  Pill,
  ShieldCheck,
} from 'lucide-react';
import { DayVitals, Medication, VitalMetric } from '../lib/types';
import { initialDocuments } from '../lib/mockData';

interface Props {
  medications: Medication[];
  vitals: VitalMetric[];
  weeklyHistory: DayVitals[];
  onMarkTaken: (id: string) => void;
  onSnooze: (id: string) => void;
  onOpenDoctorReport: () => void;
  streakDays: number;
}

type TabKey = 'medications' | 'vitals' | 'vault';

export const ProductShowcase: React.FC<Props> = ({
  medications,
  vitals,
  weeklyHistory,
  onMarkTaken,
  onSnooze,
  onOpenDoctorReport,
  streakDays,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('medications');
  const shouldReduceMotion = useReducedMotion();

  const tabs: { id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'medications', label: 'Medications & Selfie Proof', icon: Pill },
    { id: 'vitals', label: 'Vitals & Doctor PDF', icon: Activity },
    { id: 'vault', label: 'Prescription & Report Vault', icon: FolderLock },
  ];

  return (
    <section
      id="features"
      className="section-lazy py-20 lg:py-28 bg-[#F4F7FB] border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#006591] mb-3">
              CORE PLATFORM
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-[1.08]">
              Three clinical workflows in{' '}
              <span className="font-editorial italic font-normal text-[#006591]">
                one calm app.
              </span>
            </h2>
          </div>

          {/* Sculpted Segmented Tab Control */}
          <div
            role="tablist"
            aria-label="Medikto platform capabilities"
            className="inline-flex flex-wrap gap-1.5 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    selected ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="activeTabIndicator"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 bg-gradient-to-r from-[#006591] to-[#0EA5E9] rounded-xl shadow-md"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" aria-hidden="true" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Medications */}
        {activeTab === 'medications' && (
          <div
            id="panel-medications"
            role="tabpanel"
            aria-labelledby="tab-medications"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white border border-slate-200/90 rounded-[28px] p-6 sm:p-10 shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
          >
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-[#0F766E] text-xs font-bold border border-emerald-200">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Double-Dose Prevention Active</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
                Clear reminders with a strict 60-minute confirmation window.
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Pre-reminders fire before scheduled times so patients aren&apos;t caught off guard. Once confirmed manually or with selfie verification, the dose records the exact taken timestamp and locks permanently.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#050B14] to-[#0F243B] text-white">
                  <span className="text-xs font-semibold text-sky-300 block">Current Streak</span>
                  <span className="text-3xl font-extrabold mt-1 block">{streakDays} days</span>
                </div>
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#006591] to-[#0EA5E9] text-white">
                  <span className="text-xs font-semibold text-sky-100 block">Timezone Safe</span>
                  <span className="text-3xl font-extrabold mt-1 block">IST Sync</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3.5">
              {medications.map((med) => {
                const refillPct = Math.round((med.remainingPills / med.totalPills) * 100);
                return (
                  <div
                    key={med.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-[#F8FAFD] hover:border-sky-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="text-xs font-bold text-[#006591] bg-sky-100/80 px-2.5 py-0.5 rounded-full">
                          {med.scheduledTime}
                        </span>
                        <span className="text-xs text-slate-500 font-semibold">{med.period}</span>
                      </div>
                      <p className="font-extrabold text-[#0F172A] text-base">
                        {med.name}{' '}
                        <span className="font-semibold text-slate-500">{med.dosage}</span>
                      </p>
                      <p className="text-xs text-[#475569] mt-0.5">{med.instructions}</p>

                      {/* Pill Refill Progress */}
                      <div className="mt-3 flex items-center gap-2.5 max-w-[220px]">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#006591] to-[#0EA5E9]"
                            style={{ width: `${refillPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {med.remainingPills} left
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {med.status === 'taken' ? (
                        <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 text-[#0F766E] border border-emerald-200 text-xs font-bold">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Taken {med.takenTime || ''}
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onSnooze(med.id)}
                            className="px-3.5 py-2 rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {med.status === 'snoozed' ? 'Snoozed' : 'Snooze'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onMarkTaken(med.id)}
                            className="px-4 py-2 rounded-full bg-gradient-to-r from-[#006591] to-[#0EA5E9] hover:from-[#004E70] hover:to-[#0284C7] text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Confirm Taken
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Vitals */}
        {activeTab === 'vitals' && (
          <div
            id="panel-vitals"
            role="tabpanel"
            aria-labelledby="tab-vitals"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white border border-slate-200/90 rounded-[28px] p-6 sm:p-10 shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
          >
            <div className="lg:col-span-5 space-y-5">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
                Walk into every checkup with organized vitals & adherence history.
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Track systolic/diastolic blood pressure, fasting and post-meal glucose, heart rate, and temperature. Export a clean 30-day doctor summary PDF before clinic visits.
              </p>
              <button
                type="button"
                onClick={onOpenDoctorReport}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#006591] to-[#0EA5E9] hover:from-[#004E70] hover:to-[#0284C7] text-white text-xs font-bold shadow-md transition-all"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Preview Doctor Summary PDF</span>
              </button>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {vitals.map((v) => (
                  <div
                    key={v.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-[#F8FAFD]"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {v.title}
                      </span>
                      <span className="text-[11px] font-bold text-[#0F766E] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {v.statusLabel}
                      </span>
                    </div>
                    <p className="text-3xl font-extrabold text-[#0F172A]">
                      {v.value}{' '}
                      <span className="text-sm font-semibold text-slate-500">{v.unit}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{v.note}</p>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-[#050B14] text-white border border-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-300 mb-3">
                  7-Day Systolic BP & Glucose Corridor
                </p>
                <div className="grid grid-cols-7 gap-2 text-center">
                  {weeklyHistory.map((d) => (
                    <div
                      key={d.day}
                      className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10"
                    >
                      <span className="text-[11px] font-bold text-slate-400 block">
                        {d.day}
                      </span>
                      <span className="text-xs font-extrabold text-white block mt-1">
                        {d.systolic}/{d.diastolic}
                      </span>
                      <span className="text-[10px] text-emerald-300 font-semibold block mt-0.5">
                        {d.glucose}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Vault */}
        {activeTab === 'vault' && (
          <div
            id="panel-vault"
            role="tabpanel"
            aria-labelledby="tab-vault"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white border border-slate-200/90 rounded-[28px] p-6 sm:p-10 shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
          >
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 text-[#006591] text-xs font-bold border border-sky-200">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Authenticated Private Document Storage</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
                Prescriptions and lab reports stored cleanly, never scattered in chats.
              </h3>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Documents live inside private encrypted cloud storage and stream only to the patient, invited family guardians, and actively linked clinics.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {initialDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-[#F8FAFD] hover:border-sky-300 transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#006591] text-white text-[10px] font-bold">
                        {doc.type}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">{doc.size}</span>
                    </div>
                    <p className="font-bold text-sm text-[#0F172A]">{doc.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{doc.doctorOrLab}</p>
                  </div>
                  <p className="text-xs text-[#475569] line-clamp-2">{doc.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
