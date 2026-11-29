import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Medikto — Medication Reminders, Vitals & Family Care';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#FBFBF9',
          padding: '64px 72px',
          fontFamily: 'system-ui, sans-serif',
          border: '12px solid #006591',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              backgroundColor: '#006591',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              fontWeight: 800,
            }}
          >
            M
          </div>
          <span
            style={{
              fontSize: '30px',
              fontWeight: 800,
              color: '#0F172A',
              letterSpacing: '-0.02em',
            }}
          >
            Medikto
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '920px' }}>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 800,
              color: '#0F172A',
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
            }}
          >
            Never wonder if they took their medicine.
          </div>
          <div
            style={{
              fontSize: '26px',
              color: '#475569',
              lineHeight: 1.4,
            }}
          >
            Daily pill alarms, selfie dose confirmation, vitals tracking, and connected family & hospital care.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #E2E8F0',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#006591',
            fontWeight: 700,
          }}
        >
          <span>medikto.com</span>
          <span>admin.medikto.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
