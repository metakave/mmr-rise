# MMR Rise — Project Task Tracker

**Last Updated:** 2026-12-02  
**Project:** MMR Rise Executive Coaching & Advisory Platform (`mmr-rise`)

---

## Summary Status

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | **Website (Basic)** | ✅ Implemented | Core pages, service catalog, FAQ, light/dark theme, Zoho SMTP live |
| 2 | **Calendar Integration** | ✅ Implemented | Sat–Thu 9 AM–9 PM 20-min slots, GCal link, `.ics`, owner confirm |
| 3 | **Social Media Pages (+ Calendar)** | 🟡 Partial | Only LinkedIn linked; FB/YouTube/IG & social posting calendar missing |
| 4 | **Contents for Different Channels** | 🟡 Partial | Media/Speaking pages exist with sample data; channel content & URLs needed |
| 5 | **Payment Integration** | ✅ Sandbox Ready | SSLCommerz Sandbox + Cart + Checkout (BDT 20,000 Virtual Coaching) |

---

## Detailed Verification & Checklist

### 1. Website (Basic) — ✅ Implemented
**What is already built:**
- [x] Fullstack Angular 18 + Node.js/Express application (`client/` + `server/`)
- [x] Light mode as default with Dark mode toggle (`client/src/app/services/theme.service.ts`)
- [x] Core pages: Home (`/`), About MMR (`/about-mmr`), About MMR Rise (`/about-rise`), Services (`/services`), TechRise (`/techrise`), Courses (`/courses`), Speaking (`/speaking`), Media (`/media`), FAQ (`/faq`), Contact (`/contact`), Booking (`/booking`)
- [x] Official Service Catalog, Launch Version copy (Four Ways We Help, Why MMR Rise, Career History), and FAQ content integrated
- [x] Zoho Mail SMTP configured (`contact@mmrrise.com` → `mmr@mmrrise.com`) for Contact & Booking notifications (`server/emailService.js`)
- [x] WhatsApp click-to-chat (`+880 1714 113030`), LinkedIn company (`linkedin.com/company/mmrrise`) & founder (`linkedin.com/in/coachmmr`), and Footer Newsletter sign-up (`POST /api/newsletter`)
- [x] Updated `server/data/profile.json` contact hours (`Sat–Thu 9 AM–9 PM BST`) and email (`contact@mmrrise.com`)

**Remaining minor polish:**
- [ ] Upload Training Portfolio & Founder Profile PDFs for download buttons
- [ ] Deploy to production hosting with custom domain (`mmrrise.com`) and configure environment variables

---

### 2. Calendar Integration — ✅ Implemented
**What is already built:**
- [x] 20-minute slot booking system (`server/bookingService.js`, `client/src/app/pages/booking/booking.component.ts`)
- [x] Saturday–Thursday 9:00 AM – 9:00 PM BST schedule (36 slots/day), Friday strictly blocked
- [x] Double-booking prevention on backend (`POST /api/bookings`)
- [x] Automated Google Calendar event creation link (`generateGoogleCalendarUrl`)
- [x] Downloadable RFC 5545 `.ics` invite (`/api/bookings/:id/calendar.ics`)
- [x] Owner email notification with 1-click Confirm (`/api/bookings/confirm/:id`) & Add to Google Calendar button

**Optional future enhancement:**
- [ ] Live 2-way Google Calendar API sync (OAuth/Service Account) to automatically block busy personal calendar slots and auto-insert events without 1-click confirmation

---

### 3. Social Media Pages (+ Social Calendar) — 🟡 Partial / Needs Work
**What is already built:**
- [x] LinkedIn profile (`https://www.linkedin.com/in/coachmmr`) linked in Footer, Contact, About MMR, and `profile.json`

**What is NOT implemented yet:**
- [ ] Create / connect official Facebook Page, YouTube Channel, Instagram, and X/Twitter links in Footer (`client/src/app/components/footer/footer.component.ts`), Contact page, and `server/data/profile.json`
- [ ] Set up a **Social Media Content Calendar** (weekly/monthly posting schedule across LinkedIn, Facebook, YouTube, Instagram)
- [ ] Optional: Add a social calendar / campaign tracker or CMS section if managing posts inside the project

---

### 4. Contents for Different Channels — 🟡 Partial / Needs Work
**What is already built:**
- [x] `/media` page (`client/src/app/pages/media/media.component.ts`) backed by `server/data/media.json`
- [x] `/speaking` page (`client/src/app/pages/speaking/speaking.component.ts`) backed by `server/data/speaking.json`

**What is NOT implemented yet:**
- [ ] Replace sample/placeholder entries in `server/data/media.json` with real published Videos, Podcasts, Articles, and Workshop Galleries (including real external URLs / YouTube embeds)
- [ ] Prepare channel-specific content assets & templates:
  - [ ] **LinkedIn:** Executive thought-leadership posts, carousels, and case takeaways
  - [ ] **YouTube:** Keynote clips (TEDxBUET, TEDxNSU) and short advisory explainers
  - [ ] **Facebook / Instagram:** Event highlights, coaching quotes, and short reels
  - [ ] **Website Blog / Articles:** Long-form leadership & PMO articles

---

### 5. Payment Integration — ✅ Sandbox Ready (Deferred for Live)
**What is already built:**
- [x] Virtual Coaching Session product priced at **BDT 20,000** (`server/data/products.json`)
- [x] Coaching Store page (`/coaching-sessions`), Cart state (`CartService`), and Checkout page (`/checkout`)
- [x] SSLCommerz v4 Sandbox integration (`server/sslcommerzService.js`) + built-in Sandbox Simulator
- [x] Payment callbacks (`/api/payments/sslcommerz/success`, `/fail`, `/cancel`, `/ipn`) and receipt page (`/payment/:status`)

**What is NOT implemented yet (can wait until ready for live customers):**
- [ ] Register SSLCommerz Sandbox/Merchant account and add `SSLCZ_STORE_ID` & `SSLCZ_STORE_PASSWD` to `.env`
- [ ] Switch `SSLCZ_IS_LIVE=true` with production merchant credentials when ready to accept live payments
- [ ] Send automated email receipt upon successful SSLCommerz payment
