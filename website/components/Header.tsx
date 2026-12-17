'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Building2, ChevronRight, Menu, X } from 'lucide-react';
import { ADMIN_PORTAL_URL } from '../lib/siteConfig';

interface Props {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Header: React.FC<Props> = ({ activeSection, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'Features', id: 'features' },
    { label: 'For Families', id: 'for-caretakers' },
    { label: 'For Hospitals', id: 'for-hospitals' },
    { label: 'FAQ', id: 'faq' },
  ];

  return (
    <header
      id="site-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)]'
          : 'bg-[#FBFBF9]/85 backdrop-blur-md border-b border-slate-200/60'
      }`}
    >
      <div className="h-20 w-full px-6 max-w-7xl mx-auto flex items-center justify-between gap-6">
        <a
          id="brand-logo"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0057B8] rounded-lg"
        >
          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 p-1 flex items-center justify-center shadow-sm">
            <Image
              src="/images/medikto_icon_trimmed.png"
              alt="Medikto icon"
              width={32}
              height={32}
              className="h-7 w-7 object-contain"
              priority
            />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-[#0F172A]">
            Medikto
          </span>
        </a>

        <nav
          id="desktop-nav"
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 bg-slate-100/80 border border-slate-200/80 rounded-full px-2 py-1.5"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all ${
                  isActive
                    ? 'bg-white text-[#0057B8] shadow-sm border border-slate-200/60'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/70'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={ADMIN_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border border-slate-200 bg-white text-[#0F172A] hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#0057B8] font-semibold text-xs transition-all shadow-sm"
          >
            <Building2 className="w-3.5 h-3.5 text-[#0057B8]" aria-hidden="true" />
            <span>Hospital Portal</span>
          </a>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hidden sm:inline-flex items-center justify-center gap-1 h-10 px-5 rounded-full bg-[#0057B8] hover:bg-[#004494] text-white font-semibold text-xs shadow-[0_6px_18px_rgba(0,87,184,0.22)] transition-all"
          >
            <span>Get Access</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            id="mobile-menu-toggle"
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-full bg-white text-[#0F172A] flex items-center justify-center border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-white border-b border-slate-200 px-6 py-5 space-y-1 shadow-xl animate-fadeIn"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-between py-3 text-sm font-semibold text-[#0F172A] hover:text-[#0057B8] border-b border-slate-100"
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </a>
          ))}

          <div className="pt-4 grid grid-cols-2 gap-3">
            <a
              href={ADMIN_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-full border border-slate-200 bg-slate-50 text-[#0F172A] font-semibold text-xs"
            >
              <Building2 className="w-3.5 h-3.5 text-[#0057B8]" aria-hidden="true" />
              <span>Hospital Portal</span>
            </a>
            <button
              type="button"
              onClick={() => {
                onNavigate('contact');
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center justify-center h-10 rounded-full bg-[#0057B8] hover:bg-[#004494] text-white font-semibold text-xs"
            >
              Get Access
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
