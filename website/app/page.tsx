'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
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

// Above-the-fold: eager for instant LCP
import { Header } from '../components/Header';
import { HeroSection } from '../components/HeroSection';

// Below-the-fold sections: lazy-loaded chunks while preserving SSR HTML
const HowItWorks = dynamic(() =>
  import('../components/HowItWorks').then((m) => m.HowItWorks)
);
const DayInLifeSection = dynamic(() =>
  import('../components/DayInLifeSection').then((m) => m.DayInLifeSection)
);
const BentoSyncSection = dynamic(() =>
  import('../components/BentoSyncSection').then((m) => m.BentoSyncSection)
);
const ProductShowcase = dynamic(() =>
  import('../components/ProductShowcase').then((m) => m.ProductShowcase)
);
const CaregiverSection = dynamic(() =>
  import('../components/CaregiverSection').then((m) => m.CaregiverSection)
);
const RoleMatrixSection = dynamic(() =>
  import('../components/RoleMatrixSection').then((m) => m.RoleMatrixSection)
);
const HospitalSection = dynamic(() =>
  import('../components/HospitalSection').then((m) => m.HospitalSection)
);
const FaqSection = dynamic(() =>
  import('../components/FaqSection').then((m) => m.FaqSection)
);
const ContactSection = dynamic(() =>
  import('../components/ContactSection').then((m) => m.ContactSection)
);
const Footer = dynamic(() =>
  import('../components/Footer').then((m) => m.Footer)
);

// Modals: client-only lazy chunks loaded when triggered
const DoctorReportModal = dynamic(
  () => import('../components/modals/DoctorReportModal').then((m) => m.DoctorReportModal),
  { ssr: false }
);
const MonthlyCalendarModal = dynamic(
  () => import('../components/modals/MonthlyCalendarModal').then((m) => m.MonthlyCalendarModal),
  { ssr: false }
);
const InteractivePreviewModal = dynamic(
  () => import('../components/modals/InteractivePreviewModal').then((m) => m.InteractivePreviewModal),
  { ssr: false }
);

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

        <DayInLifeSection />

        <BentoSyncSection />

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

        <RoleMatrixSection />

        <HospitalSection />

        <FaqSection />

        <ContactSection />
      </main>

      <Footer onNavigate={handleNavigate} />

      {isDoctorReportOpen && (
        <DoctorReportModal
          isOpen={isDoctorReportOpen}
          onClose={() => setIsDoctorReportOpen(false)}
          patient={patient}
          medications={medications}
          vitals={vitals}
        />
      )}

      {isCalendarOpen && (
        <MonthlyCalendarModal
          isOpen={isCalendarOpen}
          onClose={() => setIsCalendarOpen(false)}
          streakDays={patient.streakDays}
        />
      )}

      {isPreviewOpen && (
        <InteractivePreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  );
}
