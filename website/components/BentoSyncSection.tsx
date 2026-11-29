'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Building2,
  Camera,
  FolderLock,
  Smartphone,
  Users,
} from 'lucide-react';
import { InViewReveal } from './motion/MotionPrimitives';

export const BentoSyncSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="sync-architecture"
      className="section-lazy py-20 lg:py-28 bg-[#050B14] text-white border-b border-white/10"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400 mb-3">
              CONNECTED CARE ARCHITECTURE
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              One confirmed dose updates{' '}
              <span className="font-editorial italic font-normal text-emerald-300">
                everyone you trust.
              </span>
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            Real-time sync across mobile, family guardian portal, and partner clinics — built on private role-isolated infrastructure.
          </p>
        </div>

        {/* Luminous Animated Connection Beam */}
        <InViewReveal>
          <div className="mb-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0B172A] via-[#0E1E36] to-[#0B172A] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
            <div className="grid grid-cols-1 md:grid-cols-5 items-center gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.05] border border-sky-400/25 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#006591] text-white flex items-center justify-center shrink-0 shadow-lg">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Patient App</p>
                  <p className="text-[11px] text-sky-300">Selfie or 1-tap log</p>
                </div>
              </div>

              <div className="hidden md:flex items-center justify-center relative h-6">
                <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden relative">
                  {!shouldReduceMotion && (
                    <motion.div
                      className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-sky-400 to-emerald-400 rounded-full"
                      animate={{ x: ['-100%', '220%'] }}
                      transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.05] border border-emerald-400/25 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-lg">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Family Guardian</p>
                  <p className="text-[11px] text-emerald-300">Read-only live feed</p>
                </div>
              </div>

              <div className="hidden md:flex items-center justify-center relative h-6">
                <div className="w-full h-[3px] bg-white/10 rounded-full overflow-hidden relative">
                  {!shouldReduceMotion && (
                    <motion.div
                      className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-emerald-400 to-sky-400 rounded-full"
                      animate={{ x: ['-100%', '220%'] }}
                      transition={{
                        duration: 2.1,
                        delay: 0.7,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.05] border border-indigo-400/25 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-slate-800 text-white flex items-center justify-center shrink-0 shadow-lg">
                  <Building2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Partner Clinic</p>
                  <p className="text-[11px] text-indigo-300">5-min OTP consent</p>
                </div>
              </div>
            </div>
          </div>
        </InViewReveal>

        {/* Rich Color-Coded Apple Health Style Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <InViewReveal className="md:col-span-7" delay={0.05}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-[#072B3A] via-[#0B1F32] to-[#081221] border border-sky-500/25 flex flex-col justify-between gap-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/30 text-sky-300 flex items-center justify-center">
                  <Camera className="w-6 h-6" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 bg-sky-500/10 border border-sky-400/20 px-3 py-1 rounded-full">
                  Zero Double Dosing
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2.5">
                  Selfie Proof & Atomic Confirmation Lock
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Patients can snap a quick photo when taking critical medicines. Our backend enforces mutual exclusion between manual tap and selfie confirmation so a single dose is never logged twice.
                </p>
              </div>
            </div>
          </InViewReveal>

          <InViewReveal className="md:col-span-5" delay={0.1}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-[#062C27] via-[#081F23] to-[#081221] border border-emerald-500/25 flex flex-col justify-between gap-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center">
                <Activity className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2.5">
                  IST-Aligned Adherence Scoring
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Every schedule, reminder cron, and 7-day compliance percentage computes strictly in Asia/Kolkata calendar dates — zero midnight drift.
                </p>
              </div>
            </div>
          </InViewReveal>

          <InViewReveal className="md:col-span-5" delay={0.12}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-[#171936] via-[#0D1528] to-[#081221] border border-indigo-400/25 flex flex-col justify-between gap-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center">
                <FolderLock className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2.5">
                  Private Authenticated Vault
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Lab reports and prescriptions live in private AWS S3 storage and stream strictly over Bearer-authenticated routes — zero public bucket links.
                </p>
              </div>
            </div>
          </InViewReveal>

          <InViewReveal className="md:col-span-7" delay={0.16}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0F2138] via-[#0A1728] to-[#081221] border border-white/15 flex flex-col justify-between gap-6">
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 text-white flex items-center justify-center">
                <Building2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-2.5">
                  Patient-Controlled Clinic Linking & Instant Revocation
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Clinics only see patients actively linked to their specific hospital via 5-minute OTP. The moment a patient unlinks, clinician access revokes immediately.
                </p>
              </div>
            </div>
          </InViewReveal>
        </div>
      </div>
    </section>
  );
};
