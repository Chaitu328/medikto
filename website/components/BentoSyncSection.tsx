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
      className="section-lazy py-20 lg:py-28 bg-white text-[#0F172A] border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0057B8] mb-3">
              CONNECTED CARE ARCHITECTURE
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#0F172A]">
              One confirmed dose updates{' '}
              <span className="font-editorial italic font-normal text-[#0F766E]">
                everyone you trust.
              </span>
            </h2>
          </div>
          <p className="text-sm text-[#475569] max-w-sm leading-relaxed">
            Real-time sync across mobile, family guardian portal, and partner clinics — built on private role-isolated infrastructure.
          </p>
        </div>

        {/* Clean Animated Connection Beam */}
        <InViewReveal>
          <div className="mb-8 p-6 sm:p-8 rounded-3xl bg-[#F4F7FB] border border-slate-200/90 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-5 items-center gap-4">
              <div className="p-4 rounded-2xl bg-white border border-[#BFDBFE] flex items-center gap-3 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-[#0057B8] text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F172A]">Patient App</p>
                  <p className="text-[11px] font-medium text-[#0057B8]">Selfie or 1-tap log</p>
                </div>
              </div>

              <div className="hidden md:flex items-center justify-center relative h-6">
                <div className="w-full h-[3px] bg-slate-200 rounded-full overflow-hidden relative">
                  {!shouldReduceMotion && (
                    <motion.div
                      className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#0057B8] to-[#0F766E] rounded-full"
                      animate={{ x: ['-100%', '220%'] }}
                      transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#A7F3D0] flex items-center gap-3 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F172A]">Family Guardian</p>
                  <p className="text-[11px] font-medium text-[#0F766E]">Read-only live feed</p>
                </div>
              </div>

              <div className="hidden md:flex items-center justify-center relative h-6">
                <div className="w-full h-[3px] bg-slate-200 rounded-full overflow-hidden relative">
                  {!shouldReduceMotion && (
                    <motion.div
                      className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#0F766E] to-[#0057B8] rounded-full"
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

              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-[#0A2540] text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F172A]">Partner Clinic</p>
                  <p className="text-[11px] font-medium text-[#475569]">5-min OTP consent</p>
                </div>
              </div>
            </div>
          </div>
        </InViewReveal>

        {/* Crisp Editorial Clinical Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <InViewReveal className="md:col-span-7" delay={0.05}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-[#EFF6FF] border border-[#BFDBFE]/90 flex flex-col justify-between gap-6">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#BFDBFE] text-[#0057B8] flex items-center justify-center shadow-sm">
                  <Camera className="w-6 h-6" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0057B8] bg-white border border-[#BFDBFE] px-3 py-1 rounded-full">
                  Zero Double Dosing
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#0F172A] mb-2.5">
                  Selfie Proof & Atomic Confirmation Lock
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Patients can snap a quick photo when taking critical medicines. Our backend enforces mutual exclusion between manual tap and selfie confirmation so a single dose is never logged twice.
                </p>
              </div>
            </div>
          </InViewReveal>

          <InViewReveal className="md:col-span-5" delay={0.1}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-[#ECFDF5] border border-[#A7F3D0]/90 flex flex-col justify-between gap-6">
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#A7F3D0] text-[#0F766E] flex items-center justify-center shadow-sm">
                <Activity className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#0F172A] mb-2.5">
                  IST-Aligned Adherence Scoring
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Every schedule, reminder cron, and 7-day compliance percentage computes strictly in Asia/Kolkata calendar dates — zero midnight drift.
                </p>
              </div>
            </div>
          </InViewReveal>

          <InViewReveal className="md:col-span-5" delay={0.12}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-6">
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-[#0A2540] flex items-center justify-center shadow-sm">
                <FolderLock className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#0F172A] mb-2.5">
                  Private Authenticated Vault
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Lab reports and prescriptions live in private AWS S3 storage and stream strictly over Bearer-authenticated routes — zero public bucket links.
                </p>
              </div>
            </div>
          </InViewReveal>

          <InViewReveal className="md:col-span-7" delay={0.16}>
            <div className="h-full p-7 sm:p-8 rounded-3xl bg-[#FBFBF9] border border-slate-200 flex flex-col justify-between gap-6">
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-[#0057B8] flex items-center justify-center shadow-sm">
                <Building2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#0F172A] mb-2.5">
                  Patient-Controlled Clinic Linking & Instant Revocation
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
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
