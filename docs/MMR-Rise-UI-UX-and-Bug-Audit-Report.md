# MMR Rise — Fullstack Website & CMS UI/UX, Bug & Security Audit Report

**Audit Date:** December 27, 2026  
**Scope:** Live Frontend (`http://localhost:4200/` — Angular 18, Desktop + Mobile, Light + Dark Mode), Live CMS (`http://localhost:5000/cms/`), and Full Backend/Frontend Codebase (`frontend/src`, `backend/`).

---

## Executive Summary

- **Live HTTP / Asset Health:** Zero HTTP 404/500 errors and zero broken `<img>` tags across audited routes.
- **Confirmed High/Critical Issues:** **11** (6 Frontend/UX & Data bugs, 5 Backend/CMS/Security bugs).
- **Confirmed Medium/Low Issues:** **18+** (Contrast, layout, accessibility, CMS ergonomics, fallback data).
- **Top 5 Immediate Wins:**
  1. **Clean live test/wrong content:** Unpublish dummy blog `"What a sponsor should see 2"`, fix Founder portrait & `"Organizations Transformed: 20+ Years"` on `/about-mmr`, replace third-party Agile video & Bangla thumbnail on Service #1.
  2. **Fix fake-success API error swallowing** (`api.service.ts`) so booking/contact/speaking failures show real errors instead of fake confirmations.
  3. **Fix Dark Mode unreadable cards** on `/contact` (`dark:via-brand-surface`) and `/training-portfolio` (`5-Step Training Approach`).
  4. **Fix critical payment & XSS security holes** before public launch (SSLCommerz bypass, `GET /api/bookings/confirm/:id` XSS, SVG upload XSS, CORS `PATCH`).
  5. **Fix navbar & footer polish:** Move `Home` before `About` in CMS Menus, remove orphaned Cart icon, fix 4-column footer wrap, and unify "Free 20-Min Clarity Call" vs "Paid Booking" messaging.

---

## 1. Confirmed Website Bugs (Live Browser + Angular Codebase)

### Critical / High Severity
| # | Issue | Location | Impact & Fix |
| :--- | :--- | :--- | :--- |
| **W1** | **Fake-success error swallowing on forms** | `frontend/src/app/services/api.service.ts:626-751` | `createBooking`, `requestSpeaking`, `submitContact`, `subscribeNewsletter` catch HTTP errors (`409` slot conflict, `400`, `500`) and show fake success screens while saving nothing. **Fix:** Remove fake `catchError(() => of(...))` on POST mutations and show inline error banners. |
| **W2** | **Past time slots selectable today + weak server validation** | `/booking`, `booking.component.ts:499-559`, `backend/bookingService.js`, `server.js:583-639` | Already-elapsed slots today (e.g., 9:00 AM at 3:20 PM BST) stay selectable; frontend uses browser local timezone instead of BST; `POST /api/bookings` doesn't reject past dates, invalid dates, or tampered `fee`. **Fix:** Filter past BST slots on both backend and frontend and validate date/slot/fee server-side. |
| **W3** | **Unplayable `/media` cards + premature view inflation** | `/media`, `media.component.ts` | Media cards claim *"Watch..."* but have zero video/audio player or article links — only static stock photos + `"Invite For Interview"`. Loading `/media` immediately fires `POST /api/media/*/view`. **Fix:** Embed playable video/audio/links and trigger view counts only on user click/play. |
| **W4** | **Dead-end global Shopping Cart icon** | Header Cart → `/checkout` | Header Cart leads to `"Your Cart is Empty"`, yet no public nav link leads to `/coaching-sessions` and courses use manual payment modal. **Fix:** Hide Cart icon until store is linked in nav, or link `/coaching-sessions`. |
| **W5** | **Unreadable Dark Mode sections** | `contact.component.ts:197-203`, `training-portfolio`, `app.component.ts:11` | `/contact` CTA card uses `dark:via-brand-surface` (white text on near-white bg); `/training-portfolio` 5-Step band renders light grey with white heading; `AppComponent` root wrapper misses `dark:bg-brand-dark`. **Fix:** Replace with `dark:via-brand-navy` / dark slate backgrounds. |
| **W6** | **Live placeholder & mismatched content** | `/about-mmr`, `/blog`, `/`, `/services` | `/about-mmr` shows Bangla YouTube thumbnail as Founder avatar, `"Organizations Transformed: 20+ Years"`, and a generic third-party Agile video; `/blog` has live test post `"What a sponsor should see 2"`; Service #1 uses a clickbait thumbnail. **Fix:** Update in CMS `Founder profile`, `Blogs`, and `Services`. |
| **W7** | **Course Enroll modal flashes "FREE" while loading** | `course-enroll-modal.component.ts:62-70, 328-334` | Before `getPaymentSettings()` resolves (`null`), `requiresPayment` is `false`, flashing `"FREE"` on paid courses. **Fix:** Show a brief loading spinner until `paymentSettings` loads and disable submit while loading. |
| **W8** | **Angular `*ngFor` getter DOM churn & unguarded properties** | `training-portfolio.ts`, `booking.ts`, `connect.ts`, `about-mmr.ts`, `header.ts`, `footer.ts`, `home.ts` | Getters returning fresh arrays inside `*ngFor` without `trackBy` cause constant DOM diffing (compounded by Home's 4s `setInterval` inside Zone.js). `p.modules.length` and `s.deliverables.slice` lack optional chaining. **Fix:** Cache derived lists, add `trackBy`, run carousel timer outside `NgZone`, and guard arrays. |

### Medium / Low Website Bugs
- **W9 — Missing empty state & grammar on `/courses`:** Selecting `"Leadership"` + `"Offline"` displays `"Showing 0 professional programs"` with an empty void (no Reset Filters button); 1 result says `"1 professional programs"`; format pill still shows `"All Formats (4)"`.
- **W10 — 10 built-in pages drop CMS `extraBlocks`:** CMS shows `"Extra sections"` on all pages, but `<app-cms-blocks>` is only mounted on 5 (`home`, `about-mmr`, `about-rise`, `services`, `techrise`).
- **W11 — Home Services Carousel edge bug:** Clicking `Previous services` near the start gets stuck (`scrollLeft` 43 → 40); arrows overlap card text.
- **W12 — Cart cleared unconditionally on `/payment/success`:** `payment-result.component.ts:119` clears cart before verifying `order.status === 'PAID'`.
- **W13 — Duplicated TS interfaces:** `api.service.ts` repeats `ManualPaymentMethod`/`CourseAccessResponse` interfaces 5 times (~240 lines).
- **W14 — Inconsistent emails & fallback data:** `mmrshohagbd@gmail.com` hardcoded in `booking.component.ts`, `bookingService.js`, `emailService.js`, `fallback-data.ts` alongside `contact@mmrrise.com` and `mmr@mmrrise.com`; portrait filename `mukhlasur-rahaman.jpg`; `FALLBACK_SLOTS` lacks `period`.
- **W15 — Accessibility & SEO debt:** Missing `<label for>`/`id`/`name`/`autocomplete` across forms, missing `aria-label` on mobile header icons, missing `role="dialog"` / Escape key on Enroll modal, keyboard-inaccessible hover dropdowns, stale JSON-LD & static canonical URL in `seo.service.ts`, undefined `animate-fadeIn` class.

---

## 2. CMS Bugs, Backend Reliability & Security Findings

### Backend & CMS Functional Bugs
| # | Issue | Location | Fix |
| :--- | :--- | :--- | :--- |
| **C1** | **CORS omits `PATCH`** | `backend/server.js:44-48` | Add `'PATCH'` to `cors({ methods: [...] })` so cross-origin CMS inbox status updates & enrollment approvals work cleanly. |
| **C2** | **CMS email attachment picker stays empty** | `backend/cms/admin.js:13, 239, 1810` | `state.media` initializes to `[]` (truthy), so `if (!state.media)` never loads `/api/cms/media` unless Images tab was visited first. **Fix:** Check `!state.media?.length` or track a `mediaLoaded` boolean. |
| **C3** | **Enrollment `'Paid'`/`'Confirmed'` don't grant access** | `backend/cmsApi.js:46, 902-915` | 8 overlapping statuses exist, but only `'Approved'` sets `accessGranted = true`. **Fix:** Simplify to `Pending Approval`, `Approved`, `Rejected`, `Completed`, `Cancelled` and ensure manual CMS enrollments generate `accessCode` & `accessGranted`. |
| **C4** | **Campaign double-send & unsaved draft dispatch** | `backend/campaigns.js:167-189`, `admin.js:2959` | `sendCampaignNow` lacks a `'sending'` lock, overwrites concurrent JSON edits, and CMS **Send now** sends stale saved draft without saving form inputs first. |
| **C5** | **CMS `Manual payments` checkbox scope** | `backend/cms/admin.js` | `"Auto-fill with Course Fee"` appears on Date/Phone fields (should only show for `number` fields); duplicate `+ Add` buttons appear top & bottom. |
| **C6** | **CMS UX defects** | `backend/cms/admin.js` & `admin.css` | Broken tablet/mobile sidebar (`<=768px` pushes editors off-screen), `.error` banner not scrolled into view, no sticky Save bar or unsaved-changes guard, `Menus` expands all 11 items by default, `Open page` links to port `5000` while `Open website` links to `4200`, 234 form controls missing `id`/`name`, dead duplicate YouTube change handlers (`admin.js:3278`). |

### Critical Security & Reliability Risks (Fix Before Public Launch)
| Severity | Finding | Location | Remediation |
| :--- | :--- | :--- | :--- |
| **CRITICAL** | **SSLCommerz payment verification bypassed** | `backend/server.js:899, 977-1042` | `success` route ignores `validation.status`/`amount`/`tran_id` and marks `PAID` even in `catch`; `ipn` trusts unverified POST body; sandbox simulator stays mounted in live mode. **Fix:** Strictly verify `VALID`/`VALIDATED`, exact amount & currency; disable sandbox when `SSLCZ_IS_LIVE=true`. |
| **HIGH** | **Stored XSS in confirmation HTML, emails & SVG uploads** | `server.js:686, 943`, `emailService.js:116-339`, `cmsApi.js:751` | Unescaped user fields rendered on same origin as `/cms` + inline `.svg` uploads in `/uploads` + unescaped ICS fields. **Fix:** HTML-escape all outputs, disallow `.svg` uploads (or add `CSP: sandbox` + `nosniff`), sanitize `.ics` newlines. |
| **HIGH** | **Unauthenticated PII & predictable IDs** | `server.js:419, 646, 769, 833` | `/api/analytics/connect` is public; `/api/bookings/confirm/:id` mutates state via unauthenticated GET; `/api/courses/access` unlocks private URLs via single email/phone/timestamp ID. **Fix:** Auth-guard analytics; use HMAC-signed tokens + require Email + Access Code pair for course access. |
| **MEDIUM** | **Default CMS credentials & JSON write race conditions** | `cmsApi.js:244`, `jsonCache.js:16`, `server.js:74` | Defaults to `mmr-rise-admin`; fixed `.tmp` file path can collide under concurrency; `writeJson` silently ignores read-only serverless FS errors while returning `201`. **Fix:** Enforce env secrets in prod, use UUID temp files, add rate-limiting on public POSTs, migrate to Postgres/SQLite for production hosting. |

---

## 3. UI/UX Design & Conversion Improvement Roadmap

### Website UI/UX Enhancements
1. **Fix "Paid" vs. Free Consultation Contradiction (High):** Unify `"GO TO PAID BOOKING CALENDAR"` / `"BOOK PAID CONSULTATION"` / hidden `fee: 5000` into clear, honest copy (**"Book a 20-Min Clarity Call"**) — and keep paid coaching cleanly separate in the Store.
2. **Declutter Header & Fix Footer Grid (High):** Reorder `Home` before `About` in CMS `Menus`; consolidate overlapping `Message & Booking` + `Contact` + `BOOK CONSULTATION`; fix 5-column footer (`lg:grid-cols-6`) so `QUICK CONNECT` stops wrapping onto row 2.
3. **Elevate Executive Brand Polish (High):** Rename `"Course Sales"` → **"Executive Academy & Courses"**; darken light-mode amber text (`#C2550A` / `#B45309`) to meet WCAG AA contrast on white; standardize one heading system (Cinzel OR Plus Jakarta Sans/Inter); replace raw OS emojis (`🎯🚀📍📞`) with consistent vector SVG icons.
4. **Upgrade Course Enrollment & B2B Checkout (High):** Add sticky header/footer to Enroll modal; lock/validate Paid Amount against course fee; add **Bank Transfer / Corporate Invoice** for ৳30k–৳40k CXO cohorts; trigger automated confirmation & approval emails; display `/courses` in a balanced 2–3 column grid when categories have 1 course each.
5. **Fulfill Promises & Polish Layout (Medium):** Embed real playable content on `/media`; add downloadable PDF Speaker Kit on `/speaking`; reconcile *"Three"* vs *"Four"* Service Lines consistently; center `/faq` & `/connect` on wide screens; replace the 27-FAQ dump on `/contact` with top 5 FAQs + link to `/faq`; fix dark-mode `<input type="date">` (`color-scheme: dark`), Friday tile contrast, and mobile announcement bar wrapping.

### CMS (`/cms`) Usability Upgrades
1. **Responsive Drawer + Sticky Save Bar:** Add a mobile/tablet collapsible sidebar toggle (`<=900px`), sticky top Save bar with dirty-state indicator, and unsaved-changes prompt on navigation.
2. **Faster Inbox & Catalog Workflows:** Add search input (by student name, email, phone, TrxID) + CSV export to Enrollments/Bookings/Contacts; make Connect Stats collapsible; collapse `Menus` cards by default; simplify Enrollment statuses to 4 clear stages.
3. **Modern Media Library:** Replace tiny native file input with a drag-and-drop upload zone, filter tabs (Images / Videos / Docs), and "in-use" deletion protection.

---

## 4. Recommended Phased Execution Plan

- **Phase 1 — Immediate Fixes & Security (1–2 Days):** Clean live test/wrong CMS data (`About MMR`, dummy blog, Service #1 thumb); fix `api.service.ts` error swallowing + past booking slots + CORS `PATCH` + `Enroll` modal loading state; patch SSLCommerz validation, XSS escaping, SVG restriction, and `/api/analytics/connect` auth.
- **Phase 2 — UI/UX & Accessibility Polish (2–4 Days):** Fix Dark Mode contrast (`/contact`, `/training-portfolio`, `AppComponent`, date pickers); fix light-mode amber WCAG contrast; reorder navbar (`Home` first), fix footer grid, fix `/courses` grid & empty state, cache remaining `*ngFor` getters, replace `alert()` with inline banners, make `/media` playable.
- **Phase 3 — CMS Ergonomics & Production Scale (Week 2):** Add CMS sticky Save bar, dirty-state guard, mobile sidebar drawer, Inbox search + CSV export, drag-and-drop media upload, and migrate JSON storage to PostgreSQL / SQLite before deploying to cloud hosting.
