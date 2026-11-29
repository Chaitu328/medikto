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
          ? 'bg-[#050B14]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.35)]'
          : 'bg-[#050B14]/65 backdrop-blur-md border-b border-white/5'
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
          className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
        >
          <div className="w-9 h-9 rounded-xl bg-white/95 p-1 flex items-center justify-center shadow-sm">
            <Image
              src="/images/medikto_icon_trimmed.png"
              alt="Medikto icon"
              width={32}
              height={32}
              className="h-7 w-7 object-contain"
              priority
            />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white">
            Medikto
          </span>
        </a>

        <nav
          id="desktop-nav"
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-2 py-1.5"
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
                    ? 'bg-white text-[#050B14] shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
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
            className="hidden sm:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full border border-white/15 bg-white/5 text-slate-100 hover:bg-white/15 font-semibold text-xs transition-all"
          >
            <Building2 className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            <span>Hospital Portal</span>
          </a>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hidden sm:inline-flex items-center justify-center gap-1 h-10 px-5 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#006591] hover:from-[#38BDF8] hover:to-[#0284C7] text-white font-semibold text-xs shadow-[0_6px_24px_rgba(14,165,233,0.35)] transition-all"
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
            className="md:hidden w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center border border-white/15 hover:bg-white/20 transition-colors"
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
          className="md:hidden bg-[#081221] border-b border-white/10 px-6 py-5 space-y-1 shadow-2xl animate-fadeIn"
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
              className="flex items-center justify-between py-3 text-sm font-semibold text-slate-200 hover:text-sky-400 border-b border-white/10"
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
            </a>
          ))}

          <div className="pt-4 grid grid-cols-2 gap-3">
            <a
              href={ADMIN_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-full border border-white/15 bg-white/5 text-white font-semibold text-xs"
            >
              <Building2 className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>Hospital Portal</span>
            </a>
            <button
              type="button"
              onClick={() => {
                onNavigate('contact');
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center justify-center h-10 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#006591] text-white font-semibold text-xs"
            >
              Get Access
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
