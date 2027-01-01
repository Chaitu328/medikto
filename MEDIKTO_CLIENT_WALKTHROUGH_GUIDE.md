# Medikto Health Platform — Complete Client Walkthrough & Operations Guide

This guide explains **every portal, the Mobile App (Android & iOS), and how all modules connect together in real time**. You can use this document both as a training manual for your client and as a step-by-step live demo script.

---

## 1. Platform Overview & How Everything Connects

Medikto is a unified medication-adherence, vitals, and clinical-record ecosystem made up of **five interfaces** connected to one central **Backend REST API** (`https://api-prd.medikto.com/api`):

```mermaid
flowchart TD
    Web["Public Website (medikto.com)<br/>Marketing, Interactive Preview & Contact Form"]
    App["Patient Mobile App (Android & iOS)<br/>Medications, Selfie Proof, Vitals, Reports, Full PDF Share"]
    Guard["Guardian Web Portal (admin.medikto.com/guardian/login)<br/>Read-Only Family Oversight & Multi-Patient Switcher"]
    Hosp["Hospital Admin Portal (admin.medikto.com/admin/login)<br/>Clinic-Scoped Patient, Adherence & Report Oversight"]
    Super["Super Admin Portal (admin.medikto.com/superadmin/login)<br/>Platform Governance, Hospitals, Subscriptions & Selfie Recovery"]

    API["Medikto Backend API (api-prd.medikto.com/api)<br/>JWT Session Rotation, RBAC, Rate Limiting, PDF Engine"]
    DB[("MongoDB Atlas / DocumentDB<br/>Users, Medications, Doses, Vitals, Reports, Hospitals")]
    S3[("AWS S3 Private Vault<br/>Authenticated Reports, Prescriptions & Selfies")]
    FB["Firebase Auth, FCM & App Check<br/>Phone OTP, Push Alarms & Attestation"]
    RZP["Razorpay Gateway<br/>₹199/mo Premium Checkout"]

    Web -->|"Contact Inquiries"| API
    App <-->|"Phone OTP, Daily Sync, PDF Export"| API
    Guard <-->|"Read-Only Live Monitoring"| API
    Hosp <-->|"5-Min Consented OTP Linking & Clinic Views"| API
    Super <-->|"Google OAuth & Global Management"| API

    API <--> DB
    API <--> S3
    App <--> FB
    API <--> FB
    App <--> RZP
    API <--> RZP
```

### Portal URLs & Access Summary

| Portal / App | URL / Distribution | Sign-In Method | Data Visibility Scope |
|---|---|---|---|
| **Public Website** | `https://medikto.com` | Public (No login) | Product info, FAQ, Hospital Portal links, Contact form |
| **Super Admin Portal** | `https://admin.medikto.com/superadmin/login` | Google OAuth (whitelisted email + Google 2-Step Verification) | Global platform access: all hospitals, admins, patients, guardians, subscriptions, deleted selfies |
| **Hospital Admin Portal** | `https://admin.medikto.com/admin/login` | Email + Password + Optional Free TOTP Authenticator MFA | **Strictly isolated** to patients actively linked to their own hospital |
| **Family / Guardian Portal** | `https://admin.medikto.com/guardian/login` | Email + Password (emailed on invite) + Optional TOTP MFA | **Strictly read-only** for patients who invited/linked them |
| **Patient Mobile App** | Android APK / Play Store & iOS TestFlight / App Store | `+91` Phone OTP (Firebase) + 4-Digit Device Security PIN | Full ownership of own profile, medicines, vitals, reports, hospital consent & caretaker invites |

---

## 2. How the Panels Attach Together (Key End-to-End Flows)

Understanding these **4 connection flows** is the best way to explain Medikto to your client:

### Flow A — Onboarding a New Hospital & Hospital Admin (Super Admin → Hospital Admin)
1. **Super Admin** logs into `/superadmin/login` via Google OAuth.
2. Opens **Hospitals** (`/superadmin/hospitals`) → clicks **Add Hospital / Create with Admin**.
3. Enters Hospital Name, Address, Admin Name, Phone, and Email.
4. The backend automatically:
   - Creates the `Hospital` record.
   - Creates the Hospital Admin account (`role: "admin"`) with a **16-character strong temporary password** and `mustChangePassword: true`.
   - Emails login credentials to the Hospital Admin.
5. **Hospital Admin** logs in at `/admin/login` → is prompted to set a strong 12+ character password in **Settings → Security** → optionally scans the free QR code in **Google Authenticator / Microsoft Authenticator / Authy** to enable Two-Factor Authentication (MFA).

### Flow B — Connecting a Patient to a Hospital (Consent-First 5-Minute OTP)
Hospitals can **never** view random patients without explicit consent. Linking works in two ways:
1. **Clinic-Initiated Linking (OTP Consent):**
   - In **Hospital Admin Portal → Patients (`/admin/patients`)**, the clinician clicks **Link Patient** and enters the patient's mobile number.
   - Backend generates a 5-minute OTP (`POST /api/hospitals/send-link-otp`) and delivers it to the patient.
   - Patient shares the 6-digit code with the clinic staff; staff submits it (`POST /api/hospitals/verify-link`).
   - The patient immediately appears inside that hospital's dashboard, medications, schedule, vitals, reports, and compliance views.
2. **Patient-Initiated Linking & Instant Revocation (Mobile App):**
   - In the **Mobile App → Profile → Manage Hospital Access**, the patient can browse partner hospitals and send a link request, or tap **Disconnect** on any connected hospital.
   - The moment a patient taps **Disconnect**, that hospital immediately loses access to the patient's records.

### Flow C — Connecting a Family Guardian / Caretaker (Patient / Admin → Guardian Portal)
1. **Invitation:**
   - A **Premium Patient** opens **Mobile App → Profile → Manage Caretakers** → taps **Invite Caretaker** (Name, Email, Phone, Relation) — *or* a **Hospital Admin / Super Admin** adds a guardian from **Caretakers (`/admin/caretakers`)** for a specific patient.
2. **Auto-Provisioning:**
   - Backend creates a Guardian account (`role: "guardian"`, `mustChangePassword: true`), creates a `CaretakerInvite`, and emails the Guardian their portal link (`https://admin.medikto.com/guardian/login`) and temporary password.
3. **Guardian Login & Read-Only Monitoring:**
   - Guardian logs in → sets a strong 12+ character password on `/guardian/change-password`.
   - Guardian now sees live medication schedules, selfie proof thumbnails, vitals, reports, prescriptions, and compliance trends for every linked patient (and can switch between multiple parents using the **Active Patient** dropdown in the sidebar).
   - **Read-Only Protection:** Every write API (`POST`/`PUT`/`DELETE`) is blocked server-side for guardians (`blockGuardianWrite`) so family members can never accidentally edit prescriptions or delete reports.

### Flow D — Daily Dose & Selfie Sync (Mobile App → Guardian & Hospital Portals)
1. Patient adds a medication (Morning / Afternoon / Evening) in the **Mobile App**.
2. Automated backend reminder crons fire FCM push notifications at scheduled IST times (`Asia/Kolkata`).
3. Inside the confirmation window, the patient confirms the dose either via **One-Tap Confirmation** OR **Selfie Proof Capture** (rear/front camera photo uploaded to private AWS S3).
4. **Atomic Mutual-Exclusion Lock:** Once confirmed by either method, the dose locks immediately so a senior cannot accidentally double-dose or log it twice.
5. **Instant Cross-Portal Sync:** Within seconds, both the **Guardian Portal** (`Today's Schedule`, `Dose History`, `Compliance`) and the **Hospital Admin Portal** (`Today's Schedule`, `Compliance`, `Dashboard`) reflect the confirmed dose, timestamp, and selfie proof.

---

## 3. Public Website Walkthrough (`https://medikto.com`)

The marketing website is built on Next.js with Medikto's light clinical design (`#FBFBF9` warm alabaster, `#0057B8` Royal Medical Blue, `#0F766E` Clinical Emerald):

1. **Header Navigation:** Links to **How It Works**, **Features**, **For Families**, **For Hospitals**, **FAQ**, plus direct buttons for **Hospital Portal** (`https://admin.medikto.com`) and **Get Access** (scrolls to contact form).
2. **Hero Section:** Interactive dose confirmation preview card (demonstrating selfie verification + one-tap Metformin confirmation) and **Watch Interactive Preview** modal.
3. **Product & Care Sections:**
   - **How It Works:** 3-step visual summary (Add/Sync → 60-Min Window & Selfie Lock → Family & Clinic Updates).
   - **A Day With Medikto:** Interactive Morning / Afternoon / Night timeline switcher.
   - **Connected Care Architecture:** Animated sync diagram connecting Patient App → Family Guardian → Partner Clinic.
   - **Interactive Product Showcase & Caregiver Feed:** Live simulated medication tabs, vitals, and family notifications.
   - **Role Matrix & Hospital Portal Showcase:** Clear comparison for Patients, Seniors, Family Guardians, and Partner Hospitals.
   - **FAQ & Contact Section:** Accordion FAQs + spam-protected Contact Us form (per-IP rate limiting, honeypot trap, fill-time check, HTML escaping, email dispatch to support).

---

## 4. Super Admin Portal Walkthrough (`https://admin.medikto.com/superadmin/login`)

**Sign In:** Click **Continue with Google** using the authorized Super Admin email (`healthreportsapp7@gmail.com`).

### Sidebar Navigation & Step-by-Step Instructions (13 Sections)

| # | Menu Item | Route | What Super Admin Can Do |
|---|---|---|---|
| 1 | **Dashboard** | `/superadmin/dashboard` | Platform-wide KPIs: total patients, active hospitals, guardians, daily adherence rate, pending/missed dose alerts, and quick activity overview. |
| 2 | **Hospitals** | `/superadmin/hospitals` | View all registered hospitals; **Create Hospital + Admin** (auto-emails admin credentials); edit hospital details; approve/suspend/reactivate hospital status; delete hospital. |
| 3 | **Caretakers** | `/superadmin/caretakers` | View all family guardians across the platform, see linked patients & invite status, add new guardians, resend login credentials email, enable/disable, or delete guardians. |
| 4 | **Patients** | `/superadmin/patients` | Search all registered patients, inspect full patient profiles, connected hospitals, adherence, and initiate/verify hospital links. |
| 5 | **Medications** | `/superadmin/medications` | Filter medications by patient/status (`active`, `completed`, `stopped`), view dosage/timings/instructions, and assist with regimen oversight. |
| 6 | **Schedule** | `/superadmin/today-schedule` | Live daily dose board (Morning / Afternoon / Evening) across patients showing `Taken`, `Pending`, `Missed`, and selfie verification proof viewer. |
| 7 | **Prescriptions** | `/superadmin/prescriptions` | View uploaded prescriptions across patients and open/download authenticated prescription files streamed securely via Bearer token (no public S3 links). |
| 8 | **Reports** | `/superadmin/reports` | Browse patient medical, lab, and vaccination reports with condition badges (`Normal`, `Moderate`, `Critical`) and authenticated PDF/image preview. |
| 9 | **Vitals** | `/superadmin/vitals` | Inspect Blood Pressure, Heart Rate, Blood Sugar, and Body Temperature logs and trends per patient, plus export vitals PDF. |
| 10 | **Compliance** | `/superadmin/compliance` | 7-day / 30-day adherence analytics charts, patient compliance rankings, and missed-dose breakdown. |
| 11 | **Deleted Selfies** | `/superadmin/deletedselfie` | **Super Admin Exclusive:** Audit expired or deleted selfie verification photos (filtered by Free 48h vs Premium 90-day retention, deleted-by, and recovery status). **Recover** an accidentally deleted selfie or **Permanently Delete** it. |
| 12 | **User Management** | `/superadmin/users` | **Super Admin Exclusive:** Master user directory across all roles (Patients, Admins, Guardians). Suspend/activate admins or guardians, delete accounts, and **Grant or Revoke Premium Subscriptions** directly for any patient (custom duration days). |
| 13 | **Settings** | `/superadmin/settings` | Account profile, notification toggles, theme preferences, and Google OAuth security status. |

*(Additional Super Admin routes available via links/actions: **Hospital Requests** `/superadmin/hospital-requests`, **Admins** `/superadmin/admins`, and **Pending Requests** `/superadmin/pendingrequests`.)*

---

## 5. Hospital Admin (Clinician) Portal Walkthrough (`https://admin.medikto.com/admin/login`)

**Sign In:** Enter Hospital Admin **Email** and **Password** (e.g., `admin@medikto.com`). If Authenticator MFA is enabled, enter the 6-digit code from Google/Microsoft Authenticator (or a single-use recovery code).

> **Tenant Isolation Rule:** A Hospital Admin only sees patients actively linked to their assigned hospital. Unlinked patients are completely hidden.

### Sidebar Navigation & Step-by-Step Instructions (10 Sections)

1. **Dashboard (`/admin/dashboard`):** Live clinic summary — total linked patients, today's taken vs missed doses, adherence percentage, and recent patient alerts.
2. **Patients (`/admin/patients`):**
   - View all patients linked to your hospital.
   - Click **Link Patient** → enter patient's mobile number → send **5-Minute OTP** → enter the code the patient provides → patient is linked immediately.
   - Click any patient row to open their detailed clinical drawer.
3. **Caretakers (`/admin/caretakers`):** View family guardians linked to your hospital's patients, invite a new guardian for a patient, or resend guardian credentials.
4. **Medications (`/admin/medications`):** Select a linked patient using the search autocomplete to review or update their active/past medication schedules.
5. **Schedule (`/admin/today-schedule`):** Monitor today's live Morning, Afternoon, and Evening dose statuses and inspect selfie verification photos.
6. **Prescriptions (`/admin/prescriptions`):** Review and download patient prescriptions securely (authenticated streaming).
7. **Reports (`/admin/reports`):** View patient lab/medical/vaccination reports filtered by patient or condition severity.
8. **Vitals (`/admin/vitals`):** Track Blood Pressure, Heart Rate, Sugar, and Temperature history for linked patients and export PDF reports.
9. **Compliance (`/admin/compliance`):** Track clinic-wide and per-patient medication adherence trends to spot patients who need follow-up between visits.
10. **Settings (`/admin/settings`):**
    - **Change Password:** Enforces strong 12+ character policy (uppercase, lowercase, digit, special char, no common/reused passwords) and automatically invalidates older JWT sessions.
    - **Two-Factor Authentication (Authenticator App):** Click **Set Up Authenticator App** → scan QR code in Google Authenticator / Microsoft Authenticator / Authy → enter 6-digit code → save the **10 single-use recovery codes**.

---

## 6. Family / Guardian Portal Walkthrough (`https://admin.medikto.com/guardian/login`)

**Sign In:** Enter the Guardian **Email** and temporary password sent via email (e.g., `testcare@gmail.com`).
- On first login (`mustChangePassword: true`), the Guardian is automatically taken to **Set New Password (`/guardian/change-password`)** to choose a strong 12+ character password.

### Active Patient Switcher (Sidebar & Top Header)
- If a Guardian monitors multiple family members (e.g., both Mother and Father), they simply pick the patient from the **Active Patient** dropdown in the sidebar — every screen updates instantly for that parent.

### Sidebar Navigation (9 Read-Only Sections)

1. **Today's Schedule (`/guardian`):** Live Morning / Afternoon / Evening checklist showing `Taken`, `Pending`, or `Missed` badges, confirmation time, and a button to view the **Selfie Proof Photo** in a preview modal.
2. **Patient Profile (`/guardian/profile`):** Patient demographics, blood group, emergency details, and connected hospital info.
3. **Medications (`/guardian/medications`):** Complete list of active and completed medicines with dosage, timings, and meal instructions.
4. **Dose History (`/guardian/history`):** Historical calendar/log of past daily doses to verify consistency over weeks.
5. **Vitals (`/guardian/vitals`):** Blood Pressure, Heart Rate, Blood Sugar, and Temperature readings and status indicators.
6. **Reports (`/guardian/reports`):** View and download uploaded lab/medical/vaccination reports (streamed securely).
7. **Prescriptions (`/guardian/prescriptions`):** View uploaded prescriptions and dosage notes.
8. **Compliance (`/guardian/compliance`):** Visual adherence score, streak, and compliance timeline chart.
9. **Change Password (`/guardian/change-password`):** Update password (12+ char strong policy) at any time.

---

## 7. Patient Mobile App Walkthrough (Android & iOS)

The Flutter mobile app is designed for effortless daily use by patients and seniors, supporting both **Dark Theme (default)** and **Light Theme**.

### A. Onboarding, Authentication & Security PIN
1. **Onboarding & Welcome:** Clean intro screens explaining pill reminders, selfie proof, and family sync.
2. **Sign Up (`RegisterScreen`):**
   - Enter Full Name, `+91` Mobile Number, optional Email, DOB, Gender, and accept Terms & Privacy Policy (optional: invite a Caretaker right during signup).
   - Complete mandatory **Firebase SMS OTP Verification** (server-side verified; accounts cannot be created without valid phone OTP).
   - Also supports **Google Sign-Up** (`GoogleConsentScreen`), which still requires phone number & explicit consent.
3. **Sign In (`LoginScreen` + `OtpScreen`):** Passwordless `+91` phone number + 6-digit SMS OTP.
4. **4-Digit Device Security PIN (`SetPinScreen` / `PinLockScreen`):**
   - After signup/login, the user sets a 4-digit security PIN (stored locally as a salted SHA-256 hash per user).
   - The PIN protects sensitive actions like **sharing medical reports, prescriptions, and the full health summary PDF**.
   - *(Note: For device security, the local PIN resets on logout or session expiry after 7 days so a lost/shared phone remains protected.)*

### B. The 4 Bottom Navigation Tabs

#### Tab 1: Home (`HomeScreen`)
- **Greeting & Profile Header:** Patient name, notification bell (with unread badge), and quick date display.
- **Daily Adherence Ring & Today's Schedule:** Switch between **Morning**, **Afternoon**, and **Evening** slots to see due medicines at a glance.
  - Tap **Mark Taken** (1-tap confirmation) or **Verify with Selfie** (opens camera for selfie proof) — once confirmed, the dose locks to prevent accidental double-dosing.
- **Quick Health Look (2×2 Vitals Grid):** Instant latest readings for **Pulse (BPM)**, **Temperature (°F)**, **BP (mmHg)**, and **Sugar (mg/dL)**.
- **Share Full Health Report (PDF)** *(directly below Quick Health Look)*:
  1. Tap the **Share Full Health Report (PDF)** card.
  2. In the filter bottom sheet, choose **Date Range** (`Last 7 Days`, `Last 30 Days`, `Last 90 Days`, `All Time`, or `Custom`) and toggle sections:
     - **Medications**
     - **Dose Verification & Adherence** *(includes optional toggle: **Include Selfie Proof Photos** — embeds up to 12 recent selfie thumbnails)*
     - **Vitals**
     - **Medical Reports & Prescriptions**
  3. Tap **Verify PIN & Share PDF** → enter your 4-digit Security PIN → backend compiles a clean A4 PDF → opens the native Android/iOS share sheet (WhatsApp, Email, Doctor, Drive, AirDrop).

#### Tab 2: Medications (`MedicationsScreen`)
- **Full Regimen List:** View Active, Completed, or Stopped medicines.
- **Add / Edit Medication:** Name, dosage, unit, timings (Morning/Afternoon/Evening), frequency (Daily/Weekly), duration/continuous toggle, instructions, and reminder alarm toggle.
- **Dose Verification & Activity History:** View past dose logs, filter by date, inspect selfie proofs, or delete a selfie photo if desired.

#### Tab 3: Add Reports (`AddReportsScreen` / Vitals & Records Hub)
- **Health Data (Vitals Logging & Trend Charts):**
  - Tap **Blood Pressure**, **Heart Rate**, **Body Temperature**, or **Sugar Levels** to log a new reading, view trend charts (`7D`/`30D`/`All`), or export a Vitals PDF.
- **Health Records Hub (`HealthRecordsHubScreen`):**
  - **Medical Reports:** Upload Lab Reports, Medical Reports, or Vaccination Records (PDF/images up to 10 MB, stored privately on AWS S3) with condition tags (`Normal`/`Moderate`/`Critical`).
  - **Prescriptions:** Upload doctor prescriptions with medicine name, dosage notes, and reminder times.
  - All document sharing requires **4-digit Security PIN verification**.

#### Tab 4: Profile (`ProfileScreen`)
- **Account & Edit Profile:** Update photo, name, age, gender, blood group, height, and weight.
- **Subscription & Plans (`PremiumPlans`):**
  - **Free Plan (₹0 forever):** Up to 50 health reports, up to 5 active medications, daily reminders, 48-hour selfie retention.
  - **Premium Plan (`₹199/month`, 60% OFF regular `₹500/month`):** **First 3 Months FREE (90-day trial)** for new users, then `₹199/month` via Razorpay checkout. Unlocks up to 250 reports, unlimited medications, **Family Caretaker/Guardian nomination**, 3-month selfie retention, detailed health analytics, and full PDF/JPEG sharing.
- **Appearance:** Switch between **Dark Theme (Default)** and **Light Theme**.
- **Security:** **Change App PIN** and **Reset App PIN** (via SMS verification).
- **Access Control:**
  - **Manage Hospital Access (`ConnectedHospitalsScreen`):** Request connection to a partner hospital or tap **Disconnect** to revoke hospital access immediately.
  - **Manage Caretakers (`ManageCaretakersScreen`):** *(Premium)* Invite family guardians by email/phone, track pending/accepted invites, or remove a guardian anytime.
- **Help & Support:** FAQs, Contact Support, Policies & Terms, **Report an Issue** (emails support with app/device diagnostics), **Logout**, and **Delete Account** (permanent deletion).

---

## 8. Security & VAPT Compliance Highlights (Client Talking Points)

All **7 VAPT security findings** have been remediated and verified:
1. **Brute-Force & Account Lockout:** 5 failed login attempts lock Admin/Guardian accounts for 15 minutes (`423 Locked`) with progressive delays and anti-enumeration `401` errors.
2. **JWT Session Rotation:** Every login, password change, logout, or account disable increments `tokenVersion`, immediately revoking all older JWTs.
3. **Mandatory Registration OTP:** `/api/auth/register` enforces fresh Firebase Phone Auth OTP verification (no unverified signups).
4. **Layered Rate Limiting (Pre-Auth & Post-Auth):** Dedicated limits on registration (`5/hr/IP`, `3/hr/phone`), contact forms (`3/10min` + honeypot + Nginx `limit_req`), login (`15/15min`), and authenticated users (`120/min` + progressive slowdown).
5. **Strong Password Policy & Free TOTP MFA:** 12+ character complexity, common/weak password blocklist, 5-password history, bcrypt cost 12, and free Authenticator App MFA with 10 recovery codes.
6. **Private Authenticated File Vault:** Reports, prescriptions, and selfies live in private AWS S3 and stream only over Bearer-authenticated routes — zero public URLs.
7. **Mobile Network Hardening:** Android release APK disables cleartext HTTP (`usesCleartextTraffic="false"`), trusts system CAs only, pins Let's Encrypt ISRG root certificates for `api-prd.medikto.com`, and integrates free Firebase App Check.

---

## 9. Recommended 10-Minute Live Client Demo Order

1. **Start at `https://medikto.com` (1 min):** Walk through the hero preview, day-in-the-life flow, and click **Hospital Portal**.
2. **Super Admin Portal (2 min):** Show `/superadmin/dashboard`, **Hospitals** (how new clinics & admins are created in one form), **User Management** (how Premium can be granted/revoked), and **Deleted Selfies** recovery.
3. **Mobile App — Patient Experience (3 min):** Show **Home** (Morning/Afternoon/Evening schedule, tap to confirm or capture selfie proof, **Quick Health Look** vitals), then tap **Share Full Health Report (PDF)** right below Quick Health Look → pick filters → enter 4-digit PIN → preview/share the generated A4 PDF! Also show **Profile → Premium Plan** (`₹199/month`, 60% OFF `₹500`, First 3 Months Free).
4. **Hospital Admin Portal (2 min):** Log in at `/admin/login` → show how only linked patients appear → open **Today's Schedule**, **Vitals**, **Reports**, and **Settings → Two-Factor Authentication**.
5. **Guardian Portal (2 min):** Log in at `/guardian/login` → show the live **Active Patient** switcher, today's confirmed dose + selfie proof modal, **Compliance** chart, and explain the read-only safety guarantee.
