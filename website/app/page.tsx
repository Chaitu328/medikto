'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  initialPatient,
  initialMedications,
  initialVitals,
  weeklyHistoryVitals,
  initialCaregiverAlerts,
} from '../lib/mockData';
import {
  Medication,
  VitalMetric,
  CaregiverAlert,
  PatientProfile,
} from '../lib/types';

import { Header } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { HowItWorks } from '../components/HowItWorks';
import { ProductShowcase } from '../components/ProductShowcase';
import { CaregiverSection } from '../components/CaregiverSection';
import { HospitalSection } from '../components/HospitalSection';
import { FaqSection } from '../components/FaqSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';

import { DoctorReportModal } from '../components/modals/DoctorReportModal';
import { MonthlyCalendarModal } from '../components/modals/MonthlyCalendarModal';
import { InteractivePreviewModal } from '../components/modals/InteractivePreviewModal';

export default function HomePage() {
  const [patient] = useState<PatientProfile>(initialPatient);
  const [medications, setMedications] = useState<Medication[]>(initialMedications);
  const [vitals] = useState<VitalMetric[]>(initialVitals);
  const [weeklyHistory] = useState(weeklyHistoryVitals);
  const [alerts, setAlerts] = useState<CaregiverAlert[]>(initialCaregiverAlerts);

  const [activeSection, setActiveSection] = useState('home');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isDoctorReportOpen, setIsDoctorReportOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleMarkTaken = (id: string) => {
    setMedications((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const nowTime = new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });
          const newRemaining = Math.max(0, m.remainingPills - 1);
          return {
            ...m,
            status: 'taken',
            takenTime: nowTime,
            remainingPills: newRemaining,
          };
        }
        return m;
      })
    );

    const targetMed = medications.find((m) => m.id === id);
    const medName = targetMed ? targetMed.name : 'Medication';

    const newAlert: CaregiverAlert = {
      id: `alert-${Date.now()}`,
      title: `${patient.name} took ${medName}`,
      description: `Confirmed intake logged at ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}. Synced to caregiver Sarah.`,
      type: 'dose_taken',
      timestamp: 'Just now',
      status: 'confirmed',
    };
    setAlerts((prev) => [newAlert, ...prev]);

    showToast(`${medName} marked taken and synced to caregiver feed.`);
  };

  const handleSnooze = (id: string) => {
    setMedications((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: 'snoozed' } : m))
    );
  };

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFBF9] text-[#0F172A] font-sans antialiased">
      {toastMessage && (
        <div
          id="live-toast"
          role="status"
          className="fixed bottom-6 right-6 z-50 max-w-md px-4 py-3.5 rounded-xl bg-[#0F172A] text-white shadow-xl border border-slate-700 flex items-center justify-between gap-3 animate-fadeIn"
        >
          <span className="text-xs sm:text-sm font-semibold text-slate-100">
            {toastMessage}
          </span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Close notification"
            className="w-6 h-6 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <Header activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="w-full pt-20 min-h-screen">
        <HeroSection
          medications={medications}
          vitals={vitals}
          onAffirmTaken={handleMarkTaken}
          onOpenGetStarted={() => handleNavigate('contact')}
          onOpenPreview={() => setIsPreviewOpen(true)}
          onOpenCalendar={() => setIsCalendarOpen(true)}
          streakDays={patient.streakDays}
        />

        <HowItWorks />

        <ProductShowcase
          medications={medications}
          vitals={vitals}
          weeklyHistory={weeklyHistory}
          onMarkTaken={handleMarkTaken}
          onSnooze={handleSnooze}
          onOpenDoctorReport={() => setIsDoctorReportOpen(true)}
          streakDays={patient.streakDays}
        />

        <CaregiverSection
          alerts={alerts}
          onOpenProfile={() => handleNavigate('contact')}
        />

        <HospitalSection />

        <FaqSection />

        <ContactSection />
      </main>

      <Footer onNavigate={handleNavigate} />

      <DoctorReportModal
        isOpen={isDoctorReportOpen}
        onClose={() => setIsDoctorReportOpen(false)}
        patient={patient}
        medications={medications}
        vitals={vitals}
      />

      <MonthlyCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        streakDays={patient.streakDays}
      />

      <InteractivePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  );
}
