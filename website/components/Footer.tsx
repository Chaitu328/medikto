'use client';

import React from 'react';
import Image from 'next/image';
import { Download, Play, ShieldCheck } from 'lucide-react';
import {
  ADMIN_PORTAL_URL,
  APP_STORE_URL,
  PLAY_STORE_URL,
  SUPPORT_EMAIL,
} from '../lib/siteConfig';

interface Props {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<Props> = ({ onNavigate }) => {
  return (
    <footer
      id="site-footer"
      className="w-full bg-[#0F172A] text-slate-300 border-t border-slate-800"
    >
      <div className="w-full px-6 max-w-7xl mx-auto pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand & Store Links */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/95 p-1 flex items-center justify-center">
                <Image
                  src="/images/medikto_icon_trimmed.png"
                  alt="Medikto icon"
                  width={32}
                  height={32}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Medikto
              </span>
            </div>

            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Daily medication alarms, selfie dose confirmation, vitals logging, and connected oversight for families and partner clinics.
            </p>

            {/* Configurable Store Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {APP_STORE_URL ? (
                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white text-[#050B14] hover:bg-slate-200 transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <div className="text-left">
                    <span className="block text-[9px] uppercase font-bold tracking-wider opacity-70 leading-none">
                      Download on
                    </span>
                    <span className="text-xs font-extrabold leading-tight">App Store</span>
                  </div>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white text-[#050B14] hover:bg-slate-200 transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <div className="text-left">
                    <span className="block text-[9px] uppercase font-bold tracking-wider opacity-70 leading-none">
                      iOS TestFlight / Store
                    </span>
                    <span className="text-xs font-extrabold leading-tight">
                      Request App Store Link
                    </span>
                  </div>
                </button>
              )}

              {PLAY_STORE_URL ? (
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors"
                >
                  <Play className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <div className="text-left">
                    <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-400 leading-none">
                      Get it on
                    </span>
                    <span className="text-xs font-extrabold leading-tight">Google Play</span>
                  </div>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors"
                >
                  <Play className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  <div className="text-left">
                    <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-400 leading-none">
                      Android Launching Soon
                    </span>
                    <span className="text-xs font-extrabold leading-tight">
                      Google Play Early Access
                    </span>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Structured Links */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                Platform
              </span>
              <a
                href="#how-it-works"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('how-it-works');
                }}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                How It Works
              </a>
              <a
                href="#features"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('features');
                }}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Medications & Vitals
              </a>
              <a
                href="#faq"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('faq');
                }}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Frequently Asked Questions
              </a>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                Portals
              </span>
              <a
                href="#for-caretakers"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('for-caretakers');
                }}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                For Families & Seniors
              </a>
              <a
                href={`${ADMIN_PORTAL_URL}/guardian/login`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Guardian Web Login
              </a>
              <a
                href={ADMIN_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Hospital Admin Portal
              </a>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                Support
              </span>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                {SUPPORT_EMAIL}
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('contact');
                }}
                className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors"
              >
                Contact Support
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Medikto Health Technologies Inc. All rights reserved.</p>
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Private Encrypted Clinical Records
          </span>
        </div>
      </div>
    </footer>
  );
};
