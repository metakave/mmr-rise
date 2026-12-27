# MMR Rise — Premium Business Visiting Card Suite

Professional brand stationery suite designed for **M Mukhlesur Rahman, PCC** and **MMR Rise**, built on a unified geometric brand system derived directly from the official MMR Rise logo and color palette.

---

## 1. Suite Overview

| Card | Purpose & Target Audience | Key Design Highlights |
| :--- | :--- | :--- |
| **Card 1 — Premium Executive (`Senior`)** | C-Suite executives, board directors, VIP partners & senior business leaders | Quiet executive minimalism (>40% open space), tailored 2.3 mm left kinetic triad spine, direct contact details, commanding Midnight Navy reverse with centered white logo & tracked `MMRRISE.COM`. |
| **Card 2 — General Audience (`Full Details`)** | General public, keynote attendees, workshops, corporate trainings & seminars | Structured 4-tier hierarchy separating Name, Role, Core Specialties & Credentials (`BUET · IBA, DU · PMP · PgMP · PfMP · DTM`), scannable `mmrrise.com` QR code, and 4-pillar service list on the navy reverse. |
| **Card 3 — Company Identity (`MMR Rise Company`)** | Corporate kits, trade booths, reception desks, institutional partners & general inquiries | Bold hero full-color logo paired with a clean framed QR badge, full-width 5-pillar capabilities band, evenly aligned corporate contact bar, and a Swiss 2-column tabular `WHAT WE DO` service matrix on the reverse. |

---

## 2. Folder & Deliverable Structure

```text
docs/
├── MMR-Rise-Business-Cards-Presentation.pdf      # 5-page executive client presentation deck
└── business-cards/
    ├── README.md                                 # Print production specifications & usage guide
    ├── preview-all-cards.html                    # Self-contained offline browser showcase (all 3 cards)
    ├── print-ready/                              # PRESS-READY PDFs (3.5" × 2.0" + 0.125" bleed + crop marks)
    │   ├── Card-1-Premium-Executive-PrintReady.pdf
    │   ├── Card-2-General-Audience-PrintReady.pdf
    │   └── Card-3-Company-Identity-PrintReady.pdf
    ├── digital/                                  # EXACT-TRIM PDFs & 400 DPI PNGs (1400 × 800 px, no crop marks)
    │   ├── Card-1-Premium-Executive-Front.png
    │   ├── Card-1-Premium-Executive-Back.png
    │   ├── Card-1-Premium-Executive-Trim.pdf
    │   ├── Card-2-General-Audience-Front.png
    │   ├── Card-2-General-Audience-Back.png
    │   ├── Card-2-General-Audience-Trim.pdf
    │   ├── Card-3-Company-Identity-Front.png
    │   ├── Card-3-Company-Identity-Back.png
    │   └── Card-3-Company-Identity-Trim.pdf
    └── source/                                   # Editable templates, transparent logos, QR SVGs & build script
        ├── card-1-premium-executive.html
        ├── card-2-general-audience.html
        ├── card-3-company-identity.html
        ├── generate_cards.py
        └── assets/
            ├── mmr-rise-logo-color.png
            ├── mmr-rise-logo-white.png
            ├── mmr-rise-logo-navy.png
            ├── mmr-rise-icon-color.png
            ├── mmr-rise-icon-white.png
            ├── mmr-rise-icon-navy.png
            ├── qr-mmrrise.svg
            ├── qr-mmrrise-dark.svg
            └── fonts/
```

---

## 3. Print Production Specifications (Hand Off to Press)

Provide the PDF files inside `print-ready/` directly to your commercial offset or digital press:

- **Finished Trim Size**: `3.5" × 2.0"` (`88.9 mm × 50.8 mm`) — Standard US / International Business Card
- **Bleed Area**: `0.125"` (`3.175 mm`) on all four sides (`3.75" × 2.25"` / `95.25 mm × 57.15 mm` total artwork box)
- **Safe Text Margin**: Minimum `0.18"` (`4.6 mm`) inside the trim line across all faces
- **Crop Marks**: `0.45 pt` hairline black trim marks placed outside the bleed zone (Page 1 = Front, Page 2 = Back)
- **Corner Cut**: Crisp `90°` square corners (recommended for executive formality; optional `2 mm` subtle radius if desired for Card 2)

### Recommended Paper Stock & Luxury Finishing

| Card | Recommended Stock | Lamination | Specialty Finish (Optional Upgrade) |
| :--- | :--- | :--- | :--- |
| **Card 1 (Premium Executive)** | `400 GSM` Uncoated Cotton or Velvet Silk Card | Soft-Touch Velvet Matte (both sides) | Raised **Spot UV** on back white logo + subtle **Blind Deboss** on front emblem watermark |
| **Card 2 (General Audience)** | `350 GSM` Premium Art Card | Matte Lamination (both sides) | Optional Spot UV on front color icon mark & back white logo |
| **Card 3 (Company Identity)** | `350–400 GSM` Silk Art Card | Soft-Touch Velvet Matte (both sides) | Raised **Spot UV** on hero front logo & kinetic bottom triad bar |

> **Printer Note for Deep Navy (`#01133B`)**: Because all three card backs feature full-bleed Midnight Navy, **Matte or Soft-Touch Velvet Lamination** is strongly recommended to prevent scuffing, white edge-cracking at the guillotine trim, and fingerprint marks.

---

## 4. Official Brand Palette & Typography

| Color Role | HEX | RGB | CMYK (Offset Approx.) |
| :--- | :--- | :--- | :--- |
| **Midnight Navy** (Primary Dark / Ink) | `#01133B` | `1, 19, 59` | `C100 M88 Y40 K65` |
| **Electric Azure** (Logo Blue) | `#026EDF` | `2, 110, 223` | `C92 M50 Y0 K0` |
| **Rise Orange** (Logo Primary Orange) | `#F87707` | `248, 119, 7` | `C0 M62 Y99 K0` |
| **Burnt Amber** (Readable Orange Text on White) | `#D7601A` | `215, 96, 26` | `C8 M72 Y100 K2` |
| **Sky Accent** (Subtle Highlight on Dark) | `#BFE1FD` | `191, 225, 253` | `C24 M6 Y0 K0` |
| **Soft Slate Tint** (Credential & Pillar Bands) | `#F4F7FC` | `244, 247, 252` | `C4 M2 Y0 K0` |

- **Display / Headings / Name**: `Plus Jakarta Sans` (Weights `600`, `700`, `800`)
- **Body / Contact Details / Tabular Numerals**: `Inter` (Weights `400`, `500`, `600`)
- **QR Code Destination**: `https://mmrrise.com` (Error Correction Level M, crisp vector SVG)

---

## 5. Regenerating After Future Edits

To update a phone number, title, email, or add a new team member's card, edit `source/generate_cards.py` and run:

```bash
python3 /home/sojib/mmr/mmr-rise/docs/business-cards/source/generate_cards.py
```

All Print-Ready PDFs, Exact-Trim PDFs, 400 DPI PNGs, `preview-all-cards.html`, and `MMR-Rise-Business-Cards-Presentation.pdf` will regenerate automatically in seconds with offline bundled fonts.
