'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../lib/siteConfig';

export const FaqSection: React.FC = () => {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="faq-accordion py-20 lg:py-24 bg-white border-b border-slate-200/80"
    >
      <div className="w-full px-6 max-w-4xl mx-auto">
        <div className="mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#006591] mb-3">
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h2
            id="faq-heading"
            className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight"
          >
            Straight answers before you get started.
          </h2>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {FAQS.map((item, idx) => (
            <details key={idx} className="group py-5" open={idx === 0}>
              <summary className="flex items-center gap-3 text-left font-bold text-base text-[#0F172A] hover:text-[#006591] transition-colors">
                <ChevronDown
                  className="faq-chevron w-4 h-4 shrink-0 text-[#006591]"
                  aria-hidden="true"
                />
                <span>{item.question}</span>
              </summary>
              <div className="pl-7 pt-3 pr-4">
                <p className="text-sm text-[#475569] leading-relaxed">{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
