# Smart Medication Directory & Auto-Populate — Scope & Pricing

## 1. Concept Overview
Currently, users manually type every field (`name`, `dosage`, `unit`, `timings`, `instructions`) when adding a medication.

The requested **Smart Medication Directory & Auto-Populate** flow adds:
1. **Type-ahead Search (2–3 letters):** Typing `"Ram"` suggests matching medicines (e.g., *Ramipril*, *Ramistar*, *Ramcor*).
2. **Strength / Dose Chips:** Selecting *Ramipril* displays available strengths (`1.25 mg`, `2.5 mg`, `5 mg`, `10 mg`).
3. **Auto-Populate Form:** Selecting `5 mg` automatically fills `name`, `dosage`, `unit`, default `timings`, `frequency`, and common `instructions`.
4. **Editable Before Save:** Users can modify any auto-populated field before saving.
5. **Custom Fallback:** Users can still enter any medicine manually if it isn't in the directory.

---

## 2. Effort Breakdown

| Component | Work Involved | Est. Effort |
|---|---|---|
| **Drug Directory Dataset (Free)** | Curate & structure ~500–2,000 common Indian & generic medicines (name, brand aliases, strengths, units, default timings/instructions) | 4–6 hrs |
| **Backend API (`Backend`)** | `MedicationCatalog` model + prefix/text index + `GET /api/medications/catalog/search?q=ram` endpoint | 3–4 hrs |
| **Flutter UI (`medikto-app`)** | Debounced autocomplete dropdown, selectable strength chips, auto-populate form logic, custom entry fallback | 6–8 hrs |
| **Testing & Edge Cases** | Duplicate handling, slow-network fallback, unit tests | 2–3 hrs |
| **Total** | | **~15–21 hours (2–3 dev days)** |

> **Cost Note:** Storing a curated open/public dataset in MongoDB is **$0/month** (no paid third-party drug APIs needed for v1).

---

## 3. Pricing Options

- **Standard Standalone Add-On:** **₹12,000 – ₹18,000** (`$250 – $400`)
- **Bundled / Goodwill Add-On:** **₹6,000 – ₹10,000** (or include a basic 200-medicine starter directory if margin allows, and charge **₹8,000 – ₹12,000** for a full 1,500+ Indian brand/generic catalog).

---

## 4. Suggested Client Reply
> *"We can definitely add the smart medication directory (type 2–3 letters for suggestions → pick strength like 2.5mg / 5mg / 10mg → auto-populate defaults with full editability). Since this requires building a curated medicine catalog, a backend search API, and the autocomplete + dose-chip UI in the mobile app (~2–3 days of work), it wasn't part of the original scope. We can add it as a small add-on for **₹10,000** (or **$300**) using a free built-in database so there are zero recurring API costs."*
