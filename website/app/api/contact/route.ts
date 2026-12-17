import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

type Bucket = { timestamps: number[] };

const shortWindowStore = new Map<string, Bucket>();
const dailyWindowStore = new Map<string, Bucket>();

const SHORT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const SHORT_MAX_REQUESTS = 3;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const DAILY_MAX_REQUESTS = 10;
const MIN_FILL_MS = 2500;

function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSeconds: number; reason?: string } {
  const now = Date.now();

  // Prune & check 10-minute window
  const shortBucket = shortWindowStore.get(ip) || { timestamps: [] };
  shortBucket.timestamps = shortBucket.timestamps.filter((t) => now - t < SHORT_WINDOW_MS);
  if (shortBucket.timestamps.length >= SHORT_MAX_REQUESTS) {
    const oldest = shortBucket.timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((SHORT_WINDOW_MS - (now - oldest)) / 1000));
    shortWindowStore.set(ip, shortBucket);
    return {
      allowed: false,
      retryAfterSeconds,
      reason: 'Too many contact requests. Please wait 10 minutes before trying again.',
    };
  }

  // Prune & check 24-hour window
  const dailyBucket = dailyWindowStore.get(ip) || { timestamps: [] };
  dailyBucket.timestamps = dailyBucket.timestamps.filter((t) => now - t < DAILY_WINDOW_MS);
  if (dailyBucket.timestamps.length >= DAILY_MAX_REQUESTS) {
    const oldest = dailyBucket.timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((DAILY_WINDOW_MS - (now - oldest)) / 1000));
    dailyWindowStore.set(ip, dailyBucket);
    return {
      allowed: false,
      retryAfterSeconds,
      reason: 'Daily contact inquiry limit reached. Please try again tomorrow.',
    };
  }

  shortBucket.timestamps.push(now);
  dailyBucket.timestamps.push(now);
  shortWindowStore.set(ip, shortBucket);
  dailyWindowStore.set(ip, dailyBucket);

  // Prevent unbounded memory growth
  if (shortWindowStore.size > 5000) shortWindowStore.clear();
  if (dailyWindowStore.size > 5000) dailyWindowStore.clear();

  return { allowed: true, retryAfterSeconds: 0 };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: rateCheck.reason },
        {
          status: 429,
          headers: { 'Retry-After': String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const { name, phone, email, description, website, formStartedAt } = body || {};

    // Honeypot bot trap: silently succeed without sending email
    if (website && String(website).trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been sent successfully. Our team will contact you shortly.',
      });
    }

    // Minimum form fill time check (bots submit instantaneously)
    if (typeof formStartedAt === 'number' && Number.isFinite(formStartedAt)) {
      const elapsed = Date.now() - formStartedAt;
      if (elapsed >= 0 && elapsed < MIN_FILL_MS) {
        return NextResponse.json(
          { error: 'Submission was too fast. Please review your details and try again.' },
          { status: 400 }
        );
      }
    }

    const cleanName = String(name || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanDescription = String(description || '').trim();

    if (!cleanName || !cleanPhone || !cleanEmail) {
      return NextResponse.json(
        { error: 'Name, Contact Number, and Email are required.' },
        { status: 400 }
      );
    }

    if (cleanName.length < 2 || cleanName.length > 100) {
      return NextResponse.json(
        { error: 'Name must be between 2 and 100 characters.' },
        { status: 400 }
      );
    }

    const phoneDigits = cleanPhone.replace(/\D/g, '');
    if (cleanPhone.length > 20 || phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: 'Please enter a valid contact phone number.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (cleanEmail.length > 120 || !emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (cleanDescription.length > 2000) {
      return NextResponse.json(
        { error: 'Message must not exceed 2000 characters.' },
        { status: 400 }
      );
    }

    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 587;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const supportEmail = process.env.SUPPORT_EMAIL || 'shahmedikto@gmail.com';

    if (!smtpUser || !smtpPass) {
      console.error('[CONTACT API CONFIG ERROR] SMTP_USER or SMTP_PASS is missing from environment.');
      return NextResponse.json(
        { error: 'Contact service is temporarily unavailable. Please email support directly.' },
        { status: 503 }
      );
    }

    const safeName = escapeHtml(cleanName.replace(/[\r\n]/g, ' '));
    const safePhone = escapeHtml(cleanPhone.replace(/[\r\n]/g, ' '));
    const safeEmail = escapeHtml(cleanEmail.replace(/[\r\n]/g, ' '));
    const safeDescription = cleanDescription ? escapeHtml(cleanDescription) : '<em>No additional description provided.</em>';

    const emailSubject = `[Medikto Public Inquiry] New Message from ${cleanName.replace(/[\r\n]/g, ' ')}`;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(emailSubject)}</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f7fa; margin: 0; padding: 24px;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
          <tr>
            <td style="background: linear-gradient(135deg, #006591 0%, #0ea5e9 100%); padding: 32px 28px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">Medikto Health Platform</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 6px 0 0 0; font-size: 14px;">New Public Website Contact Form Submission</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px 28px;">
              <h2 style="color: #0f172a; margin: 0 0 16px 0; font-size: 18px; font-weight: 700;">Inquiry Details</h2>
              
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #475569; width: 140px; font-size: 13px;">Full Name</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600; font-size: 14px;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #475569; font-size: 13px;">Contact Number</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #006591; font-weight: 600; font-size: 14px;">${safePhone}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #475569; font-size: 13px;">Email Address</td>
                  <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0; color: #006591; font-weight: 600; font-size: 14px;">${safeEmail}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 16px; font-weight: 700; color: #475569; font-size: 13px;">Submitted At</td>
                  <td style="padding: 12px 16px; color: #64748b; font-size: 13px;">${new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })} IST</td>
                </tr>
              </table>

              <h3 style="color: #0f172a; margin: 0 0 8px 0; font-size: 15px; font-weight: 700;">Message / Description</h3>
              <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 16px; color: #0369a1; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">
                ${safeDescription}
              </div>
            </td>
          </tr>
          <tr>
            <td style="background: #f8fafc; padding: 20px 28px; text-align: center; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 12px;">
              © 2026 Medikto Health Platform. This message was submitted via the official public website contact form.
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"Medikto Web Inquiry" <${smtpUser}>`,
      to: `${supportEmail}, ${smtpUser}`,
      replyTo: cleanEmail,
      subject: emailSubject,
      html: htmlContent,
    });

    console.log(`[CONTACT FORM] Email successfully dispatched for ${cleanName}`);

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been sent successfully. Our team will contact you shortly.',
    });
  } catch (error: unknown) {
    console.error('[CONTACT API ERROR]', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to send your inquiry. Please try again or reach out to support directly.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
