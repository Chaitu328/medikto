# Medikto Website Design System (`pbakaus/impeccable` + Editorial Clinical)

## 1. Visual Philosophy
Medikto serves Indian patients managing daily medication regimens, older adults who need high-legibility controls, worried family caregivers checking in from afar, and partner hospitals running clinic oversight. The interface avoids generic "AI slop" (neon dark glows, `blur-3xl` orbs, `bg-gradient-to-r` pill clutter, and pulsing status dots) in favor of calm, high-contrast **Editorial Clinical** craft.

## 2. Color Tokens
- **Canvas Background:** `#FBFBF9` (Warm Alabaster — gentle on aging eyes)
- **Primary Surface:** `#FFFFFF` (Crisp Card / Container)
- **Subtle Surface:** `#F3F5F8` (Slate Mist for secondary panels)
- **Editorial Contrast Section:** `#0F172A` (Deep Clinical Slate for Hospital Portal showcase)
- **Primary Ink:** `#0F172A` (Headlines & primary copy)
- **Secondary Ink:** `#475569` (Body text, minimum 4.5:1 contrast)
- **Muted Metadata:** `#64748B`
- **Primary Brand Teal:** `#006591` (Hover: `#004E70`)
- **Verified Clinical Sage:** `#0F766E` / `#ECFDF5` (Taken / confirmed statuses)
- **Hairline Border:** `#E2E8F0` (`1px solid`)

## 3. Typography
- **Font Family:** `Plus Jakarta Sans` self-hosted via `next/font/google` (zero layout shift / zero external `<link>` flash).
- **Icons:** Inline SVG icons via `lucide-react` exclusively — zero Google Material Symbols webfont spans (eliminates FOUT word flashes on load).
- **Hierarchy:** Strictly one `<h1>` per page (`clamp(2.25rem, 4.2vw, 3.6rem)`, tight tracking `-0.03em`), clear `<h2>` section titles (`clamp(1.75rem, 2.8vw, 2.5rem)`), `16px–18px` body text.

## 4. Layout & Motion Discipline
- **Asymmetric Grids:** 12-column grid with breathing room (`max-w-7xl`), crisp `1px` architectural rails instead of heavy drop shadows.
- **Compositor-Safe Motion:** Animations restricted to `opacity` and `transform`, gated with `prefers-reduced-motion`. Elements never remain invisible (`opacity: 0`) if motion is reduced or disabled.
- **Native Accessibility:** FAQ accordions built on semantic `<details>` / `<summary>` with find-in-page support; tabs expose `role="tablist"`, `role="tab"`, and `aria-selected`.
