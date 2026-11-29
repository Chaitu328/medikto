import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Plus_Jakarta_Sans, Instrument_Serif } from 'next/font/google';
import { FAQS, SITE_URL, SUPPORT_EMAIL } from '../lib/siteConfig';
import SmoothScroll from '../components/motion/SmoothScroll';
import { ScrollProgressBar } from '../components/motion/MotionPrimitives';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-serif',
});

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const viewport: Viewport = {
  themeColor: '#006591',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'Medikto — Medication Reminders, Vitals & Family Care',
  description:
    'Daily pill alarms, selfie dose confirmation, blood pressure and sugar tracking, and real-time updates for family caregivers and partner hospitals.',
  keywords: [
    'medication reminder app',
    'pill tracker India',
    'senior medication management',
    'selfie dose verification',
    'family caregiver health app',
    'blood pressure log',
    'blood sugar tracker',
    'prescription vault',
    'hospital patient adherence portal',
    'Medikto',
  ],
  authors: [{ name: 'Medikto Health Technologies Inc.' }],
  creator: 'Medikto',
  publisher: 'Medikto Health Technologies Inc.',
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Medikto — Never Wonder If They Took Their Medicine',
    description:
      'Clear daily pill alarms, optional selfie dose proof, vitals tracking, and connected caregiver & hospital oversight.',
    url: SITE_URL,
    siteName: 'Medikto',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Medikto — Medication Management & Family Care Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Medikto — Medication Reminders, Vitals & Family Care',
    description:
      'Clear daily pill alarms, optional selfie dose proof, vitals tracking, and real-time caregiver updates.',
    images: ['/opengraph-image'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/images/medikto_icon.png', sizes: '192x192', type: 'image/png' },
      { url: '/images/medikto_icon_trimmed.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/images/medikto_icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Medikto',
      description: 'Medication reminders, vitals logging, and connected family & hospital care.',
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Medikto Health Technologies Inc.',
      url: SITE_URL,
      logo: `${SITE_URL}/images/medikto_logo.png`,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: SUPPORT_EMAIL,
      },
    },
    {
      '@type': 'MobileApplication',
      '@id': `${SITE_URL}/#app`,
      name: 'Medikto',
      operatingSystem: 'Android, iOS',
      applicationCategory: 'HealthApplication',
      description:
        'Daily medication alarm, selfie dose confirmation, vitals monitoring, and caregiver alerts.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
    {
      '@type': 'MedicalWebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: 'Medikto — Medication Reminders, Vitals & Family Care',
      description:
        'Patient-centric medication adherence and vitals tracking for patients, older adults, family caregivers, and partner clinics.',
      medicalAudience: ['Patient', 'Caregiver', 'Senior', 'Clinician'],
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: FAQS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${instrumentSerif.variable} scroll-smooth`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="antialiased font-sans text-[#0F172A] bg-[#FBFBF9] selection:bg-[#006591]/15 selection:text-[#006591]">
        <ScrollProgressBar />
        {GA_ID && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${GA_ID}', {
                    page_path: window.location.pathname,
                  });
                `,
              }}
            />
          </>
        )}
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
