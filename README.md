# MMR Rise — Official Web Platform
### Mukhlasur Rahaman | Executive Coach, Corporate Trainer & Management Consultant

A fullstack web application built with **Angular (v18)** and **Node.js (Express)** for **Mukhlasur Rahaman** and his advisory firm **MMR Rise**. Designed with high-end executive aesthetics (Deep Navy, Royal Gold, Crisp Typography) and built-in lead generation, paid booking scheduling, and course sales.

---

## 📌 Features & Pages Implemented

### 1. Services Delivered (Content & Delivery Details)
1. **Strategic Consulting** — Diagnostics, market positioning, business model innovation & revenue optimization.
2. **Organizational Transformation** — Cultural realignment, organizational health index, agile change management.
3. **Project Management Consultancy** — PMO setup, PMP/Agile delivery frameworks, crisis recovery.
4. **Organizational Coaching** — Team dynamics, trust benchmarks, OKR cascades, conflict resolution.
5. **Executive Coaching** — Confidential 1-on-1 C-Suite retainers, 360 leadership assessments, strategic sounding board.
6. **Frequently Asked Questions (FAQ)** — Categorized accordion covering retainers, confidentiality, timelines, and formats.

### 2. Website Pages & Modules
- **Home Page (`/`)**: Executive Hero section, Credibility Stats (18+ Years, 500+ Leaders, 65+ Orgs), Core Services overview, Featured Courses, Keynote spotlight, and direct CTA.
- **About Mukhlasur Rahaman (`/about-mmr`)**: Detailed executive biography, 18+ years journey, PMP & Agile credentials, 4-pillar coaching philosophy, and leadership quotes.
- **About MMR Rise (`/about-rise`)**: Advisory firm vision, mission, and the proprietary **R.I.S.E.** transformation framework.
- **Consulting Services (`/services`)**: Full service delivery information, deliverables checklist, engagement durations, target audiences, and inquiry buttons.
- **Course Sales (`/courses`)**: Both Online Virtual and Offline (Dhaka) academy bootcamps, price cards in BDT, curriculum highlights, and interactive seat enrollment modal.
- **Speaking Engagements (`/speaking`)**: Keynote speech topics, themes, formats, and corporate summit invitation booking form.
- **Media & Thought Leadership (`/media`)**: Video speeches, podcast interviews, publications, and workshop series gallery.
- **Paid Booking Page (`/booking`)**: Interactive booking calendar with tier selection (Discovery Call, Executive Deep-Dive, Corporate Audit), live timeslot picker, and payment simulation (bKash / Card / Bank).
- **Contact Form & Office Info (`/contact`)**: Direct executive office inquiry form connected to Node.js backend, Gulshan-2 office coordinates, plus full FAQ section.

---

## How to run

The public website and the CMS are separate apps.

**Terminal 1 — backend API and CMS**

```bash
cd backend
npm install
node server.js
```

- API: `http://localhost:5000`
- CMS: `http://localhost:5000/cms`
- Local CMS password until you set `CMS_PASSWORD`: `mmr-rise-admin`

**Terminal 2 — public website**

```bash
cd frontend
npm install
npm start
```

Website: `http://localhost:4200`

Copy `.env.example` to `.env` and set `CMS_PASSWORD` before anyone else can open the CMS. The CMS writes to JSON files on disk, so it needs a normal Node server. A read-only host such as Vercel will not keep CMS edits.

## What you can change in the CMS

- Header menu, dropdowns, and footer links
- Logo, announcement bar, header button, phone, email, and social links
- Text, buttons, and images on every existing page
- New pages, then add them to the menu
- Services, courses, speaking topics, media, FAQs, coaching products, the 24 training programs, and the founder profile
- Blog posts: title, image, date, summary, and full text. The homepage shows the latest three, and each card opens the post. Add posts under Blogs. Turn Published off to hide one.
- Uploaded images
- A read-only inbox for contact messages, bookings, enrollments, and orders

Save in the CMS, then refresh the website. The public site reads one cached content response, so the CMS stays light and the website stays fast.

## Project structure

```text
mmr-rise/
├── frontend/                 # Public Angular website only
│   └── src/app/
│       ├── components/       # Header, footer, shared content blocks
│       ├── pages/            # Designed pages plus CMS-built pages
│       └── services/         # API and site-content clients
└── backend/                  # API, data, and CMS admin
    ├── cms/                  # Admin screens (no frontend framework)
    ├── data/                 # Page content and catalogs
    ├── uploads/              # Images added in the CMS
    ├── server.js             # Public API and booking/payment routes
    └── cmsApi.js             # CMS login and editors
```

