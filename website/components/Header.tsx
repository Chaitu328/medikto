'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Building2, ChevronRight, Menu, X } from 'lucide-react';
import { ADMIN_PORTAL_URL } from '../lib/siteConfig';

interface Props {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Header: React.FC<Props> = ({ activeSection, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      className="fixed top-0 left-0 right-0 z-50 bg-[#FBFBF9]/95 backdrop-blur-md border-b border-slate-200/80"
    >
      <div className="h-20 w-full px-6 max-w-7xl mx-auto flex items-center justify-between gap-6">
        <a
          id="brand-logo"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006591] rounded-lg"
        >
          <Image
            src="/images/medikto_icon_trimmed.png"
            alt="Medikto icon"
            width={36}
            height={36}
            className="h-8 w-8 sm:h-9 sm:w-9 object-contain"
            priority
          />
          <Image
            src="/images/medikto_title_trimmed.png"
            alt="Medikto"
            width={130}
            height={24}
            className="h-5 sm:h-6 w-auto object-contain"
            priority
          />
        </a>

        <nav
          id="desktop-nav"
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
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
                className={`relative py-2 text-sm font-semibold tracking-tight transition-colors ${
                  isActive
                    ? 'text-[#006591]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 right-0 h-0.5 bg-[#006591] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={ADMIN_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-slate-300 bg-white text-slate-800 hover:border-[#006591] hover:text-[#006591] font-semibold text-xs transition-colors"
          >
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>Hospital Portal</span>
          </a>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#006591] hover:bg-[#004E70] text-white font-semibold text-xs transition-colors"
          >
            Contact Us
          </button>

          <button
            id="mobile-menu-toggle"
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-lg bg-white text-slate-800 flex items-center justify-center border border-slate-200 hover:bg-slate-50 transition-colors"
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
          className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-1 shadow-lg animate-fadeIn"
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
              className="flex items-center justify-between py-3 text-sm font-semibold text-slate-700 hover:text-[#006591] border-b border-slate-100"
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </a>
          ))}

          <div className="pt-3 grid grid-cols-2 gap-3">
            <a
              href={ADMIN_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-slate-300 bg-white text-slate-800 font-semibold text-xs"
            >
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Hospital Portal</span>
            </a>
            <button
              type="button"
              onClick={() => {
                onNavigate('contact');
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center justify-center h-10 rounded-lg bg-[#006591] text-white font-semibold text-xs"
            >
              Contact Us
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
