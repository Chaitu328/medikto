'use client';

import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { trackContactSubmit } from '../lib/analytics';
import { SUPPORT_EMAIL } from '../lib/siteConfig';

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    description: '',
    website: '', // hidden honeypot field
  });
  const formStartedAt = useRef<number>(Date.now());

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.name.trim() || !formData.phone.trim() || !formData.email.trim()) {
      setStatus('error');
      setErrorMessage('Please fill in your Name, Contact Number, and Email.');
      return;
    }

    try {
      setStatus('loading');
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          formStartedAt: formStartedAt.current,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit the form. Please try again.');
      }

      setStatus('success');
      trackContactSubmit('Public Contact Form');
      formStartedAt.current = Date.now();
      setFormData({
        name: '',
        phone: '',
        email: '',
        description: '',
        website: '',
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Something went wrong. Please try again later.';
      setStatus('error');
      setErrorMessage(msg);
    }
  };

  return (
    <section
      id="contact"
      className="section-lazy py-20 lg:py-28 bg-[#F4F7FB]"
    >
      <div className="w-full px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#006591] mb-3">
                CONTACT & EARLY ACCESS
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-[1.08]">
                Talk directly with{' '}
                <span className="font-editorial italic font-normal text-[#006591]">
                  the Medikto team.
                </span>
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Need mobile app access for your family, onboarding for a hospital clinic, or support with your account? Send us a note and we&apos;ll reply within 24 hours.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-slate-200">
                <div className="w-10 h-10 rounded-lg bg-[#F3F5F8] text-[#006591] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Official Email
                  </p>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="text-sm font-bold text-[#0F172A] hover:text-[#006591] transition-colors"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-slate-200">
                <div className="w-10 h-10 rounded-lg bg-[#F3F5F8] text-[#0F766E] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Private Clinical Storage
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Authenticated file streaming & zero public S3 exposure
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-slate-200">
                <div className="w-10 h-10 rounded-lg bg-[#F3F5F8] text-[#006591] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Support Hours
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    Mon – Sat, response within 24 hours
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-[#0F172A]">Send a Message</h3>
                <p className="text-sm text-[#64748B] mt-1">
                  Share your phone number and email so our team can follow up directly.
                </p>
              </div>

              {status === 'success' && (
                <div
                  role="status"
                  className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 animate-fadeIn"
                >
                  <div className="w-7 h-7 rounded-full bg-[#0F766E] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-emerald-900">
                      Message sent successfully
                    </p>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Thank you for reaching out. Our team will contact you shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatus('idle')}
                      className="mt-2 text-xs font-semibold text-emerald-900 underline"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              )}

              {errorMessage && status === 'error' && (
                <div
                  id="contact-error-banner"
                  role="alert"
                  className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 animate-fadeIn"
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                  <p className="text-xs font-semibold text-rose-800">{errorMessage}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Hidden honeypot field to trap automated form spam */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="hidden"
                />
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                  >
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#FBFBF9] border border-slate-200 focus:border-[#006591] focus:bg-white focus:ring-2 focus:ring-[#006591]/15 text-[#0F172A] text-sm font-medium outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Contact Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#FBFBF9] border border-slate-200 focus:border-[#006591] focus:bg-white focus:ring-2 focus:ring-[#006591]/15 text-[#0F172A] text-sm font-medium outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                    >
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#FBFBF9] border border-slate-200 focus:border-[#006591] focus:bg-white focus:ring-2 focus:ring-[#006591]/15 text-[#0F172A] text-sm font-medium outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="contact-desc"
                      className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
                    >
                      Message
                    </label>
                    <span className="text-[11px] font-medium text-slate-400">Optional</span>
                  </div>
                  <textarea
                    id="contact-desc"
                    rows={4}
                    placeholder="Tell us if you're requesting mobile app access or hospital clinic onboarding..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full p-3.5 rounded-lg bg-[#FBFBF9] border border-slate-200 focus:border-[#006591] focus:bg-white focus:ring-2 focus:ring-[#006591]/15 text-[#0F172A] text-sm font-medium outline-none resize-none transition-colors"
                  />
                </div>

                <button
                  id="contact-submit-btn"
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full h-12 px-6 rounded-full bg-gradient-to-r from-[#006591] to-[#0EA5E9] hover:from-[#004E70] hover:to-[#0284C7] disabled:opacity-60 text-white font-bold text-sm shadow-[0_10px_28px_rgba(14,165,233,0.3)] transition-all inline-flex items-center justify-center gap-2"
                >
                  {status === 'loading' ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Inquiry</span>
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
