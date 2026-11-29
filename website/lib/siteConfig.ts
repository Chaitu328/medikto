export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://medikto.com';

export const ADMIN_PORTAL_URL = 'https://admin.medikto.com';

/**
 * Add your live Apple App Store & Google Play Store URLs here (or via env vars)
 * once store listings are finalized. While empty, store buttons smoothly guide
 * visitors to the Early Access / Contact form.
 */
export const APP_STORE_URL =
  process.env.NEXT_PUBLIC_APP_STORE_URL || '';

export const PLAY_STORE_URL =
  process.env.NEXT_PUBLIC_PLAY_STORE_URL || '';

export const SUPPORT_EMAIL = 'info@medikto.com';
export const SUPPORT_PHONE_LABEL = '+91 800-MEDIKTO';

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'What is Medikto and who is it built for?',
    answer:
      'Medikto is a medication schedule, vitals log, and clinical document vault built for patients managing chronic regimens, older adults who benefit from clear reminders, family caregivers checking adherence remotely, and partner hospitals.',
  },
  {
    question: 'How does selfie dose confirmation work?',
    answer:
      'When a scheduled dose alarm rings, the patient confirms intake with one tap inside the 60-minute window and can attach a quick verification selfie. Once confirmed, the dose locks immediately to prevent accidental double dosing.',
  },
  {
    question: 'How do family caregivers receive alerts without hovering?',
    answer:
      'Patients invite trusted family members as read-only Guardians. Whenever a dose is confirmed, snoozed, or missed, or when a new blood pressure or sugar reading is logged, the caregiver timeline updates in real time.',
  },
  {
    question: 'How do I connect my account to a hospital or doctor?',
    answer:
      'Inside the Medikto mobile app, patients request a connection with their clinic and confirm using a 5-minute OTP. Only while actively linked can that hospital’s clinicians view schedules, vitals, and shared prescriptions. You can unlink at any time.',
  },
  {
    question: 'Is Medikto free for patients and families?',
    answer:
      'Yes. Patients and family caregivers can start using Medikto free for daily schedules and reminders, with an optional Premium plan for expanded medical report storage and 30-day doctor summary exports.',
  },
  {
    question: 'Can we access the clinic dashboard or mobile apps today?',
    answer:
      'Partner hospitals and guardians can sign in immediately at admin.medikto.com. Mobile app builds are rolling out across iOS App Store and Google Play — leave your details in the contact form below for direct download access.',
  },
];
