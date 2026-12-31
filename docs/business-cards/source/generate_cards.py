#!/usr/bin/env python3
"""
MMR Rise — Premium Business Visiting Card Suite Generator
Generates:
  - Editable HTML source templates for all 3 cards (Front + Back)
  - Exact-trim 2-page PDFs (3.5" x 2.0" / 88.9mm x 50.8mm)
  - High-resolution 400 DPI exact-trim PNGs (1400 x 800 px)
  - Press-ready 2-page PDFs with 0.125" (3.175mm) bleed & hairline crop marks
  - Interactive browser showcase (preview-all-cards.html)
  - Client Presentation Deck PDF (MMR-Rise-Business-Cards-Presentation.pdf)
"""

import base64
import os
import subprocess
import tempfile
from pathlib import Path

BASE_DIR = Path("/home/sojib/mmr/mmr-rise/docs/business-cards")
DOCS_DIR = Path("/home/sojib/mmr/mmr-rise/docs")
SOURCE_DIR = BASE_DIR / "source"
ASSETS_DIR = SOURCE_DIR / "assets"
FONTS_DIR = ASSETS_DIR / "fonts"
PRINT_DIR = BASE_DIR / "print-ready"
DIGITAL_DIR = BASE_DIR / "digital"

CHROME_BIN = "/usr/bin/google-chrome"


def b64_file(path: Path, mime: str) -> str:
    data = path.read_bytes()
    return f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}"


def build_font_css() -> str:
    font_specs = [
        ("Plus Jakarta Sans", 400, "plus-jakarta-sans-400.woff2"),
        ("Plus Jakarta Sans", 500, "plus-jakarta-sans-500.woff2"),
        ("Plus Jakarta Sans", 600, "plus-jakarta-sans-600.woff2"),
        ("Plus Jakarta Sans", 700, "plus-jakarta-sans-700.woff2"),
        ("Plus Jakarta Sans", 800, "plus-jakarta-sans-800.woff2"),
        ("Inter", 400, "inter-400.woff2"),
        ("Inter", 500, "inter-500.woff2"),
        ("Inter", 600, "inter-600.woff2"),
        ("Inter", 700, "inter-700.woff2"),
    ]
    rules = []
    for family, weight, fname in font_specs:
        fpath = FONTS_DIR / fname
        uri = b64_file(fpath, "font/woff2")
        rules.append(
            f"@font-face {{ font-family: '{family}'; font-style: normal; "
            f"font-weight: {weight}; font-display: block; src: url('{uri}') format('woff2'); }}"
        )
    return "\n".join(rules)


def load_assets() -> dict:
    return {
        "logo_color": b64_file(ASSETS_DIR / "mmr-rise-logo-color.png", "image/png"),
        "logo_white": b64_file(ASSETS_DIR / "mmr-rise-logo-white.png", "image/png"),
        "logo_navy": b64_file(ASSETS_DIR / "mmr-rise-logo-navy.png", "image/png"),
        "icon_color": b64_file(ASSETS_DIR / "mmr-rise-icon-color.png", "image/png"),
        "icon_white": b64_file(ASSETS_DIR / "mmr-rise-icon-white.png", "image/png"),
        "icon_navy": b64_file(ASSETS_DIR / "mmr-rise-icon-navy.png", "image/png"),
        "qr_light": b64_file(ASSETS_DIR / "qr-mmrrise.svg", "image/svg+xml"),
        "qr_dark": b64_file(ASSETS_DIR / "qr-mmrrise-dark.svg", "image/svg+xml"),
    }


# Crisp vector UI icons (1.5px stroke, optically balanced)
ICON_PHONE = (
    '<svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" '
    'stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'
    '<rect x="4.2" y="1.6" width="7.6" height="12.8" rx="1.6"/>'
    '<line x1="7.2" y1="11.9" x2="8.8" y2="11.9"/>'
    "</svg>"
)

ICON_MAIL = (
    '<svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" '
    'stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'
    '<rect x="1.8" y="3.2" width="12.4" height="9.6" rx="1.5"/>'
    '<path d="M2.4 4.2L8 8.6L13.6 4.2"/>'
    "</svg>"
)

ICON_GLOBE = (
    '<svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" '
    'stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'
    '<circle cx="8" cy="8" r="6"/>'
    '<ellipse cx="8" cy="8" rx="2.7" ry="6"/>'
    '<line x1="2.2" y1="8" x2="13.8" y2="8"/>'
    "</svg>"
)

# Shared CSS base for all cards.
# Crucial print geometry:
#   Trim size:  3.50in x 2.00in  (88.90mm x 50.80mm)
#   Bleed:      0.125in on every side -> Bleed box = 3.75in x 2.25in (95.25mm x 57.15mm)
#   Safe zone:  0.18in inset from trim edge -> inner live area sits comfortably inside trim.
#
# Each card face is authored inside `.bleed-box` (3.75in x 2.25in) with `.trim-box`
# centered at (left: 0.125in, top: 0.125in, width: 3.5in, height: 2.0in).
# Background fills & full-bleed edge bars sit in `.bleed-box`; all live text/logos sit
# inside `.trim-box` respecting generous safe margins.
# In "trim" mode, the page is clipped cleanly to 3.5in x 2.0in (shifted -0.125in).
# In "press" mode, the page is 4.25in x 2.75in showing the full 3.75in x 2.25in bleed
# plus hairline 0.4pt crop marks marking exact 3.5in x 2.0in trim lines + press slug.

SHARED_CARD_CSS = """
:root {
  --navy: #01133B;
  --navy-mid: #061D52;
  --navy-soft: #0C2A6B;
  --blue: #026EDF;
  --sky: #BFE1FD;
  --orange: #F87707;
  --amber: #D7601A;
  --ink: #0F1C36;
  --slate: #475872;
  --muted: #64748B;
  --hairline: #DCE5F2;
  --surface: #F4F7FC;
  --white: #FFFFFF;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--ink);
  background: #FFFFFF;
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}

.ic {
  width: 9.5pt;
  height: 9.5pt;
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}

/* Base card face box = full bleed size (3.75in x 2.25in) */
.card-bleed {
  position: relative;
  width: 3.75in;
  height: 2.25in;
  overflow: hidden;
  background: var(--white);
}

.card-bleed.dark {
  background: var(--navy);
  color: var(--white);
}

/* Trim area inside bleed box */
.card-trim {
  position: absolute;
  left: 0.125in;
  top: 0.125in;
  width: 3.5in;
  height: 2.0in;
  z-index: 5;
}

/* Geometric faceted backdrop for dark backs (echoing the logo's upward diagonal split) */
.dark-facets {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

/* Subtle architectural watermark */
.watermark {
  position: absolute;
  z-index: 2;
  pointer-events: none;
  user-select: none;
}

/* =========================================================
   CARD 1 — PREMIUM EXECUTIVE CARD (Senior / C-Suite)
   ========================================================= */
.c1-front-topbar {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 0.185in; /* 0.125in bleed + 0.06in visible precision bar */
  z-index: 4;
}

.c1-front-wm {
  right: -0.05in;
  bottom: -0.18in;
  height: 1.32in;
  opacity: 0.030;
}

.c1-front-inner {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0.24in 0.22in 0.19in 0.22in;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.c1-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.08in;
}

.c1-top-logo {
  height: 0.31in;
  width: auto;
  flex-shrink: 0;
  object-fit: contain;
  display: block;
  margin-top: 0.005in;
}

.c1-name {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 12.4pt;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: var(--navy);
  white-space: nowrap;
}

.c1-name .cred {
  font-weight: 700;
  font-size: 9.8pt;
  letter-spacing: 0.02em;
  color: var(--blue);
}

.c1-role {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 600;
  font-size: 8.5pt;
  letter-spacing: 0.01em;
  color: var(--amber);
  margin-top: 0.045in;
}

.c1-bottom-group {
  display: flex;
  flex-direction: column;
  gap: 0.11in;
}

.c1-contacts {
  display: flex;
  align-items: center;
  gap: 0.26in;
}

.c1-contact-item {
  display: inline-flex;
  align-items: center;
  gap: 0.06in;
  font-size: 8.0pt;
  font-weight: 500;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.005em;
}

.c1-contact-item .ic {
  color: var(--navy);
  width: 9pt;
  height: 9pt;
}

.c1-footer {
  width: 100%;
  padding-top: 0.065in;
  border-top: 0.75pt solid transparent;
  border-image: linear-gradient(90deg, var(--orange) 0%, #F87707 34%, #DCE5F2 100%) 1;
}

.c1-services {
  font-family: 'Inter', sans-serif;
  font-size: 5.55pt;
  font-weight: 500;
  color: var(--slate);
  letter-spacing: 0.002em;
  white-space: nowrap;
}

.c1-services .sep {
  color: var(--orange);
  font-weight: 700;
  margin: 0 0.026in;
}

/* Card 1 Back */
.c1-back-bottom-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 0.175in; /* 0.125in bleed + 0.05in visible razor bar */
  z-index: 4;
}

.c1-back-inner {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0.24in 0.26in 0.22in 0.26in;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
}

.c1-back-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 0.08in;
}

.c1-back-logo {
  height: 0.56in;
  width: auto;
  display: block;
}

.c1-back-web {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7.5pt;
  font-weight: 600;
  letter-spacing: 0.36em;
  padding-left: 0.36em; /* optically center tracked text */
  color: var(--sky);
  margin-top: 0.13in;
}

.c1-back-rule {
  width: 2.84in;
  height: 0.8pt;
  background: linear-gradient(90deg, rgba(248,119,7,0.12) 0%, rgba(248,119,7,0.92) 50%, rgba(248,119,7,0.12) 100%);
  margin-top: 0.18in;
}

.c1-back-contacts {
  width: 2.84in;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.34in;
  padding-bottom: 0.03in;
}

.c1-back-contact-item {
  display: inline-flex;
  align-items: center;
  gap: 0.06in;
  font-size: 7.4pt;
  font-weight: 500;
  color: #EEF3FA;
  font-variant-numeric: tabular-nums;
}

.c1-back-contact-item .ic {
  color: var(--orange);
  width: 8.6pt;
  height: 8.6pt;
}

/* =========================================================
   CARD 2 — GENERAL AUDIENCE CARD (Full Details)
   ========================================================= */
.c2-front-topbar {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 0.185in; /* 0.125in bleed + 0.06in visible precision bar */
  z-index: 4;
}

.c2-front-inner {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0.165in 0.22in 0.115in 0.22in;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.c2-top-group {
  display: flex;
  flex-direction: column;
  gap: 0.10in;
}

.c2-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.08in;
}

.c2-name {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 12.4pt;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: var(--navy);
  white-space: nowrap;
}

.c2-name .cred {
  font-weight: 700;
  font-size: 9.8pt;
  letter-spacing: 0.02em;
  color: var(--blue);
}

.c2-role-row {
  display: flex;
  align-items: center;
  gap: 0.065in;
  margin-top: 0.036in;
}

.c2-role-bar {
  width: 0.14in;
  height: 1.6pt;
  background: var(--orange);
  border-radius: 1pt;
}

.c2-role {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 700;
  font-size: 8.1pt;
  color: var(--ink);
  letter-spacing: 0.005em;
}

.c2-logo-full {
  height: 0.31in;
  width: auto;
  flex-shrink: 0;
  object-fit: contain;
  display: block;
  margin-top: 0.005in;
}

.c2-authority {
  margin-top: 0;
}

.c2-specialties {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7.4pt;
  font-weight: 600;
  color: var(--amber);
  letter-spacing: 0.004em;
}

.c2-specialties .sep {
  color: var(--blue);
  margin: 0 0.045in;
  font-weight: 700;
}

.c2-cred-box {
  margin-top: 0.055in;
  background: var(--surface);
  border-left: 2pt solid var(--blue);
  padding: 0.045in 0.08in;
  border-radius: 0 2.5pt 2.5pt 0;
  font-family: 'Inter', sans-serif;
  font-size: 6.35pt;
  font-weight: 600;
  color: #1A3359;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.c2-cred-box .sep {
  color: var(--orange);
  margin: 0 0.032in;
  font-weight: 700;
}

.c2-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-top: 0;
}

.c2-contact-stack {
  display: flex;
  flex-direction: column;
  gap: 0.065in;
  padding-bottom: 0.035in;
}

.c2-contact-line {
  display: flex;
  align-items: center;
  gap: 0.065in;
  font-size: 7.6pt;
  font-weight: 500;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.c2-ic-badge {
  width: 13pt;
  height: 13pt;
  border-radius: 2.5pt;
  background: #EDF4FD;
  color: var(--navy);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.c2-ic-badge .ic {
  width: 7.8pt;
  height: 7.8pt;
}

.c2-qr-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.028in;
}

.c2-qr-url {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 5.5pt;
  font-weight: 700;
  color: var(--navy);
  letter-spacing: 0.02em;
  line-height: 1;
  text-align: center;
}

.c2-qr-frame {
  width: 0.43in;
  height: 0.43in;
  padding: 1.8pt;
  background: var(--white);
  border: 0.75pt solid var(--hairline);
  border-radius: 3pt;
  display: flex;
  align-items: center;
  justify-content: center;
}

.c2-qr-frame img {
  width: 100%;
  height: 100%;
  display: block;
}

/* Card 2 Back */
.c2-back-inner {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0.19in 0.23in 0.19in 0.23in;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.c2-back-wm {
  right: -0.06in;
  top: 0.58in;
  height: 1.08in;
  opacity: 0.044;
}

.c2-back-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.c2-back-logo {
  height: 0.33in;
  width: auto;
  display: block;
}

.c2-back-web-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.055in;
  padding: 0.035in 0.085in;
  border-radius: 99pt;
  background: rgba(255, 255, 255, 0.07);
  border: 0.6pt solid rgba(191, 225, 253, 0.24);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 6.7pt;
  font-weight: 600;
  letter-spacing: 0.13em;
  color: #FFFFFF;
}

.c2-back-web-pill .ic {
  color: var(--orange);
  width: 8.2pt;
  height: 8.2pt;
}

.c2-back-list {
  display: flex;
  flex-direction: column;
  gap: 0.072in;
  margin-top: 0.02in;
}

.c2-back-li {
  display: flex;
  align-items: center;
  gap: 0.085in;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7.75pt;
  font-weight: 500;
  color: #F4F7FC;
  letter-spacing: 0.005em;
}

.c2-bullet {
  width: 4.5pt;
  height: 4.5pt;
  background: var(--orange);
  border-radius: 1pt;
  flex-shrink: 0;
}

.c2-back-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.095in;
  border-top: 0.75pt solid rgba(248, 119, 7, 0.72);
}

.c2-back-contact {
  display: inline-flex;
  align-items: center;
  gap: 0.055in;
  font-size: 7.25pt;
  font-weight: 500;
  color: #E8EFFA;
  font-variant-numeric: tabular-nums;
}

.c2-back-contact .ic {
  color: var(--orange);
  width: 8.4pt;
  height: 8.4pt;
}

/* =========================================================
   CARD 3 — COMPANY IDENTITY CARD (MMR Rise Corporate)
   ========================================================= */
.c3-front-bottom-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 0.19in; /* 0.125in bleed + 0.065in visible signature triad bar */
  z-index: 4;
}

.c3-front-corner-accent {
  position: absolute;
  top: 0;
  right: 0;
  width: 0.92in;
  height: 0.42in;
  z-index: 3;
  pointer-events: none;
}

.c3-front-inner {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0.21in 0.22in 0.21in 0.23in;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.c3-hero-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.c3-hero-logo {
  height: 0.50in;
  width: auto;
  display: block;
}

.c3-qr-block {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.c3-qr-box {
  width: 0.48in;
  height: 0.48in;
  padding: 2pt;
  background: var(--white);
  border: 0.75pt solid var(--hairline);
  border-radius: 3pt;
}

.c3-qr-box img {
  width: 100%;
  height: 100%;
  display: block;
}

.c3-qr-caption {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 4.8pt;
  font-weight: 700;
  letter-spacing: 0.13em;
  color: var(--muted);
  text-transform: uppercase;
  margin-top: 2.5pt;
}

.c3-pillars-strip {
  background: var(--surface);
  border-left: 2.4pt solid var(--orange);
  padding: 0.06in 0.085in;
  border-radius: 0 3pt 3pt 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 5.75pt;
  font-weight: 600;
  color: var(--navy);
  letter-spacing: 0.004em;
  white-space: nowrap;
}

.c3-pillars-strip .sep {
  color: var(--orange);
  font-weight: 800;
  margin: 0 0.036in;
}

.c3-contact-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.095in;
  border-top: 0.6pt solid var(--hairline);
  gap: 0.08in;
}

.c3-contact-item {
  display: inline-flex;
  align-items: center;
  gap: 0.04in;
  font-size: 6.35pt;
  font-weight: 600;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
  text-decoration: none;
  white-space: nowrap;
}

.c3-contact-item .ic {
  color: var(--blue);
  width: 7.5pt;
  height: 7.5pt;
}

/* Card 3 Back */
.c3-back-inner {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 0.17in 0.22in 0.18in 0.22in;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.c3-back-wm {
  right: -0.06in;
  top: 0.58in;
  height: 1.08in;
  opacity: 0.042;
}

.c3-back-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.c3-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.07in;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 6.8pt;
  font-weight: 800;
  letter-spacing: 0.26em;
  color: var(--orange);
  text-transform: uppercase;
}

.c3-eyebrow-bar {
  width: 0.16in;
  height: 2pt;
  background: var(--orange);
  border-radius: 1pt;
}

.c3-back-mini-icon {
  height: 0.21in;
  width: auto;
  opacity: 0.88;
}

.c3-matrix {
  display: flex;
  flex-direction: column;
  gap: 0.052in;
  margin-top: 0.01in;
}

.c3-row {
  display: grid;
  grid-template-columns: 0.75in 1fr;
  align-items: baseline;
  column-gap: 0.08in;
  padding-bottom: 0.036in;
  border-bottom: 0.45pt solid rgba(191, 225, 253, 0.11);
}

.c3-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.c3-cat {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7.05pt;
  font-weight: 700;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  gap: 0.05in;
}

.c3-cat::before {
  content: "";
  width: 3pt;
  height: 3pt;
  border-radius: 50%;
  background: var(--orange);
  flex-shrink: 0;
}

.c3-desc {
  font-family: 'Inter', sans-serif;
  font-size: 6.65pt;
  font-weight: 400;
  color: #DCE7F7;
  letter-spacing: 0.004em;
  white-space: nowrap;
}

.c3-back-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.08in;
  border-top: 0.75pt solid rgba(248, 119, 7, 0.75);
}

.c3-back-contact {
  display: inline-flex;
  align-items: center;
  gap: 0.052in;
  font-size: 7.05pt;
  font-weight: 500;
  color: #EEF3FA;
  font-variant-numeric: tabular-nums;
}

.c3-back-contact .ic {
  color: var(--orange);
  width: 8.2pt;
  height: 8.2pt;
}
"""


def svg_dark_facets(variant: int = 1) -> str:
    """Subtle tone-on-tone diagonal geometric facets mirroring the MMR Rise upward angle."""
    if variant == 1:
        return """
        <svg class="dark-facets" viewBox="0 0 375 225" preserveAspectRatio="none">
          <defs>
            <linearGradient id="g1a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0A2768" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#01133B" stop-opacity="0"/>
            </linearGradient>
            <linearGradient id="g1b" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#026EDF" stop-opacity="0.11"/>
              <stop offset="100%" stop-color="#01133B" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <polygon points="0,0 165,0 85,225 0,225" fill="url(#g1a)"/>
          <polygon points="260,0 375,0 375,225 190,225" fill="url(#g1b)"/>
          <line x1="85" y1="225" x2="165" y2="0" stroke="#BFE1FD" stroke-opacity="0.06" stroke-width="0.8"/>
        </svg>
        """
    elif variant == 2:
        return """
        <svg class="dark-facets" viewBox="0 0 375 225" preserveAspectRatio="none">
          <defs>
            <linearGradient id="g2a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#092561" stop-opacity="0.50"/>
              <stop offset="100%" stop-color="#01133B" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <polygon points="245,0 375,0 375,225 175,225" fill="url(#g2a)"/>
          <line x1="175" y1="225" x2="245" y2="0" stroke="#026EDF" stroke-opacity="0.16" stroke-width="0.9"/>
        </svg>
        """
    else:
        return """
        <svg class="dark-facets" viewBox="0 0 375 225" preserveAspectRatio="none">
          <defs>
            <linearGradient id="g3a" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0A2869" stop-opacity="0.52"/>
              <stop offset="100%" stop-color="#01133B" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <polygon points="235,0 375,0 375,225 168,225" fill="url(#g3a)"/>
          <polygon points="0,0 78,0 24,225 0,225" fill="#061D52" fill-opacity="0.5"/>
        </svg>
        """


def svg_triad_bar_horizontal(navy_pct=66, blue_pct=18) -> str:
    """Signature MMR Rise angled 3-tone horizontal accent bar (Navy -> Azure -> Orange)."""
    x1 = int(375 * navy_pct / 100)
    x2 = int(375 * (navy_pct + blue_pct) / 100)
    slant = 10
    return f"""
    <svg width="100%" height="100%" viewBox="0 0 375 20" preserveAspectRatio="none" style="display:block">
      <rect x="0" y="0" width="375" height="20" fill="#F87707"/>
      <polygon points="0,0 {x2+slant},0 {x2},20 0,20" fill="#026EDF"/>
      <polygon points="0,0 {x1+slant},0 {x1},20 0,20" fill="#01133B"/>
    </svg>
    """


def svg_duo_bar_horizontal(blue_pct=78) -> str:
    """Crisp Azure -> Orange kinetic bottom bar for dark navy backs."""
    x1 = int(375 * blue_pct / 100)
    slant = 10
    return f"""
    <svg width="100%" height="100%" viewBox="0 0 375 20" preserveAspectRatio="none" style="display:block">
      <rect x="0" y="0" width="375" height="20" fill="#F87707"/>
      <polygon points="0,0 {x1+slant},0 {x1},20 0,20" fill="#026EDF"/>
    </svg>
    """


def svg_triad_spine_vertical() -> str:
    """Signature left-edge vertical spine for Card 1 (Executive Quiet Luxury)."""
    return """
    <svg width="100%" height="100%" viewBox="0 0 24 225" preserveAspectRatio="none" style="display:block">
      <rect x="0" y="0" width="24" height="225" fill="#F87707"/>
      <polygon points="0,0 24,0 24,180 0,190" fill="#026EDF"/>
      <polygon points="0,0 24,0 24,148 0,158" fill="#01133B"/>
    </svg>
    """


def card1_faces(a: dict) -> tuple[str, str]:
    front = f"""
    <div class="card-bleed">
      <div class="c1-front-topbar">{svg_triad_bar_horizontal(64, 18)}</div>
      <img class="watermark c1-front-wm" src="{a['icon_navy']}" alt=""/>
      <div class="card-trim">
        <div class="c1-front-inner">
          <div class="c1-header">
            <div>
              <div class="c1-name">M Mukhlesur Rahman, <span class="cred">PCC</span></div>
              <div class="c1-role">Founder, MMR Rise</div>
            </div>
            <img class="c1-top-logo" src="{a['logo_color']}" alt="MMR Rise"/>
          </div>

          <div class="c1-bottom-group">
            <div class="c1-contacts">
              <div class="c1-contact-item">{ICON_PHONE}<span>+880 1714 113030</span></div>
              <div class="c1-contact-item">{ICON_MAIL}<span>mmr@mmrrise.com</span></div>
            </div>

            <div class="c1-footer">
              <div class="c1-services">
                Executive Coaching<span class="sep">&middot;</span>Corporate Training<span class="sep">&middot;</span>Strategic Advisory<span class="sep">&middot;</span>Business Partnering
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    """

    back = f"""
    <div class="card-bleed dark">
      {svg_dark_facets(1)}
      <div class="c1-back-bottom-bar">{svg_duo_bar_horizontal(76)}</div>
      <div class="card-trim">
        <div class="c1-back-inner">
          <div class="c1-back-center">
            <img class="c1-back-logo" src="{a['logo_white']}" alt="MMR Rise"/>
            <div class="c1-back-web">MMRRISE.COM</div>
            <div class="c1-back-rule"></div>
          </div>

          <div class="c1-back-contacts">
            <div class="c1-back-contact-item">{ICON_PHONE}<span>+880 1987 979797</span></div>
            <div class="c1-back-contact-item">{ICON_MAIL}<span>contact@mmrrise.com</span></div>
          </div>
        </div>
      </div>
    </div>
    """
    return front, back


def card2_faces(a: dict) -> tuple[str, str]:
    front = f"""
    <div class="card-bleed">
      <div class="c2-front-topbar">{svg_triad_bar_horizontal(64, 18)}</div>
      <div class="card-trim">
        <div class="c2-front-inner">
          <div class="c2-top-group">
            <div class="c2-header">
              <div>
                <div class="c2-name">M Mukhlesur Rahman, <span class="cred">PCC</span></div>
                <div class="c2-role-row">
                  <span class="c2-role">Founder, MMR Rise</span>
                </div>
              </div>
              <img class="c2-logo-full" src="{a['logo_color']}" alt="MMR Rise"/>
            </div>

            <div class="c2-authority">
              <div class="c2-specialties">
                Executive Coach<span class="sep">&middot;</span>Corporate Trainer<span class="sep">&middot;</span>Strategic Advisor
              </div>
              <div class="c2-cred-box">
                B.Sc. EEE (BUET)<span class="sep">&middot;</span>MBA (IBA, DU)<span class="sep">&middot;</span>PMP<span class="sep">&middot;</span>PgMP<span class="sep">&middot;</span>PfMP<span class="sep">&middot;</span>DTM
              </div>
            </div>
          </div>

          <div class="c2-bottom">
            <div class="c2-contact-stack">
              <div class="c2-contact-line">
                <span class="c2-ic-badge">{ICON_PHONE}</span>
                <span>+880 1714 113030</span>
              </div>
              <div class="c2-contact-line">
                <span class="c2-ic-badge">{ICON_MAIL}</span>
                <span>mmr@mmrrise.com</span>
              </div>
            </div>

            <div class="c2-qr-wrap">
              <div class="c2-qr-frame">
                <img src="{a['qr_light']}" alt="QR code to mmrrise.com"/>
              </div>
              <div class="c2-qr-url">mmrrise.com</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    """

    back = f"""
    <div class="card-bleed dark">
      {svg_dark_facets(2)}
      <img class="watermark c2-back-wm" src="{a['icon_white']}" alt=""/>
      <div class="c1-back-bottom-bar">{svg_duo_bar_horizontal(76)}</div>
      <div class="card-trim">
        <div class="c2-back-inner">
          <div class="c2-back-top">
            <img class="c2-back-logo" src="{a['logo_white']}" alt="MMR Rise"/>
            <div class="c2-back-web-pill">{ICON_GLOBE}<span>MMRRISE.COM</span></div>
          </div>

          <div class="c2-back-list">
            <div class="c2-back-li"><span class="c2-bullet"></span><span>Executive &amp; Leadership Coaching</span></div>
            <div class="c2-back-li"><span class="c2-bullet"></span><span>Corporate &amp; Public Training</span></div>
            <div class="c2-back-li"><span class="c2-bullet"></span><span>Strategy &amp; Project Portfolio Consulting</span></div>
            <div class="c2-back-li"><span class="c2-bullet"></span><span>Board Advisory &amp; Business Partnering</span></div>
          </div>

          <div class="c2-back-footer">
            <div class="c2-back-contact">{ICON_PHONE}<span>+880 1987 979797</span></div>
            <div class="c2-back-contact">{ICON_MAIL}<span>contact@mmrrise.com</span></div>
          </div>
        </div>
      </div>
    </div>
    """
    return front, back


def card3_faces(a: dict) -> tuple[str, str]:
    front = f"""
    <div class="card-bleed">
      <div class="c3-front-bottom-bar">{svg_triad_bar_horizontal(62, 20)}</div>
      <div class="card-trim">
        <div class="c3-front-inner">
          <div class="c3-hero-row">
            <img class="c3-hero-logo" src="{a['logo_color']}" alt="MMR Rise"/>
            <div class="c3-qr-block">
              <div class="c3-qr-box"><img src="{a['qr_light']}" alt="QR code to mmrrise.com"/></div>
            </div>
          </div>

          <div class="c3-pillars-strip">
            Coaching<span class="sep">&middot;</span>Training<span class="sep">&middot;</span>Advisory<span class="sep">&middot;</span>Speaking<span class="sep">&middot;</span>Business Partnering
          </div>

          <div class="c3-contact-bar">
            <div class="c3-contact-item">{ICON_PHONE}<span>+880 1987 979797</span></div>
            <div class="c3-contact-item">{ICON_MAIL}<span>contact@mmrrise.com</span></div>
            <div class="c3-contact-item">{ICON_GLOBE}<span>mmrrise.com</span></div>
          </div>
        </div>
      </div>
    </div>
    """

    back = f"""
    <div class="card-bleed dark">
      {svg_dark_facets(3)}
      <img class="watermark c3-back-wm" src="{a['icon_white']}" alt=""/>
      <div class="c1-back-bottom-bar">{svg_duo_bar_horizontal(76)}</div>
      <div class="card-trim">
        <div class="c3-back-inner">
          <div class="c3-back-header">
            <div class="c3-eyebrow"><span class="c3-eyebrow-bar"></span><span>WHAT WE DO</span></div>
            <img class="c3-back-mini-icon" src="{a['icon_white']}" alt=""/>
          </div>

          <div class="c3-matrix">
            <div class="c3-row">
              <div class="c3-cat">Coaching</div>
              <div class="c3-desc">Executive, Leadership and Team Coaching</div>
            </div>
            <div class="c3-row">
              <div class="c3-cat">Training</div>
              <div class="c3-desc">Leadership, Management and Workplace Skills</div>
            </div>
            <div class="c3-row">
              <div class="c3-cat">Consulting</div>
              <div class="c3-desc">Organization Design, Governance, Project Portfolio</div>
            </div>
            <div class="c3-row">
              <div class="c3-cat">Speaking</div>
              <div class="c3-desc">Keynotes and Panels on Leadership and Change</div>
            </div>
            <div class="c3-row">
              <div class="c3-cat">Partnering</div>
              <div class="c3-desc">Technology &amp; Business Partnerships</div>
            </div>
          </div>

          <div class="c3-back-footer">
            <div class="c3-back-contact">{ICON_PHONE}<span>+880 1987 979797</span></div>
            <div class="c3-back-contact">{ICON_MAIL}<span>contact@mmrrise.com</span></div>
          </div>
        </div>
      </div>
    </div>
    """
    return front, back


def build_trim_doc(title: str, front_html: str, back_html: str, font_css: str) -> str:
    """2-page exact trim-size HTML (3.5in x 2.0in per page) for digital PDF & 400 DPI PNG export."""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>{title} — Trim Proof</title>
<style>
{font_css}
{SHARED_CARD_CSS}
@page {{
  size: 3.5in 2.0in;
  margin: 0;
}}
html, body {{
  width: 3.5in;
  margin: 0;
  padding: 0;
  background: #FFFFFF;
}}
.trim-page {{
  position: relative;
  width: 3.5in;
  height: 2.0in;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
}}
.trim-page:last-child {{
  page-break-after: auto;
  break-after: auto;
}}
.trim-page > .card-bleed {{
  position: absolute;
  left: -0.125in;
  top: -0.125in;
}}
</style>
</head>
<body>
  <div class="trim-page">{front_html}</div>
  <div class="trim-page">{back_html}</div>
</body>
</html>
"""


def crop_marks_svg(slug_text: str) -> str:
    """
    Press sheet size: 4.25in x 2.75in (425 x 275 in 0.01in units)
    Bleed box (3.75in x 2.25in): x=[25..400], y=[25..250]
    Trim box  (3.50in x 2.00in): x=[37.5..387.5], y=[37.5..237.5]
    Crop ticks sit completely outside bleed box (gap 5 units = 0.05in beyond bleed edge).
    """
    return f"""
    <svg class="crop-overlay" viewBox="0 0 425 275" width="4.25in" height="2.75in" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#000000" stroke-width="0.45" fill="none">
        <!-- Top-Left trim marks -->
        <line x1="37.5" y1="6" x2="37.5" y2="21"/>
        <line x1="6" y1="37.5" x2="21" y2="37.5"/>
        <!-- Top-Right trim marks -->
        <line x1="387.5" y1="6" x2="387.5" y2="21"/>
        <line x1="404" y1="37.5" x2="419" y2="37.5"/>
        <!-- Bottom-Left trim marks -->
        <line x1="37.5" y1="254" x2="37.5" y2="269"/>
        <line x1="6" y1="237.5" x2="21" y2="237.5"/>
        <!-- Bottom-Right trim marks -->
        <line x1="387.5" y1="254" x2="387.5" y2="269"/>
        <line x1="404" y1="237.5" x2="419" y2="237.5"/>
      </g>
      <!-- Subtle bleed boundary corner indicators (cyan print guide) -->
      <g stroke="#026EDF" stroke-opacity="0.45" stroke-width="0.3" stroke-dasharray="1.5 1.5" fill="none">
        <line x1="25" y1="10" x2="25" y2="21"/>
        <line x1="400" y1="10" x2="400" y2="21"/>
        <line x1="25" y1="254" x2="25" y2="265"/>
        <line x1="400" y1="254" x2="400" y2="265"/>
      </g>
      <text x="212.5" y="266.5" text-anchor="middle" font-family="Inter, sans-serif" font-size="4.4" fill="#475569" letter-spacing="0.4">{slug_text}</text>
    </svg>
    """


def build_press_doc(card_label: str, front_html: str, back_html: str, font_css: str) -> str:
    """2-page press-ready HTML (4.25in x 2.75in) with full 0.125in bleed & exact hairline crop marks."""
    slug_f = f"{card_label} — FRONT  |  TRIM: 3.5&quot; &times; 2.0&quot; (88.9 &times; 50.8 mm)  |  BLEED: 0.125&quot; (3.175 mm)"
    slug_b = f"{card_label} — BACK  |  TRIM: 3.5&quot; &times; 2.0&quot; (88.9 &times; 50.8 mm)  |  BLEED: 0.125&quot; (3.175 mm)"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>{card_label} — Print Ready</title>
<style>
{font_css}
{SHARED_CARD_CSS}
@page {{
  size: 4.25in 2.75in;
  margin: 0;
}}
html, body {{
  width: 4.25in;
  margin: 0;
  padding: 0;
  background: #FFFFFF;
}}
.press-page {{
  position: relative;
  width: 4.25in;
  height: 2.75in;
  background: #FFFFFF;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
}}
.press-page:last-child {{
  page-break-after: auto;
  break-after: auto;
}}
.bleed-mount {{
  position: absolute;
  left: 0.25in;
  top: 0.25in;
  width: 3.75in;
  height: 2.25in;
}}
.crop-overlay {{
  position: absolute;
  left: 0;
  top: 0;
  z-index: 20;
  pointer-events: none;
}}
</style>
</head>
<body>
  <div class="press-page">
    <div class="bleed-mount">{front_html}</div>
    {crop_marks_svg(slug_f)}
  </div>
  <div class="press-page">
    <div class="bleed-mount">{back_html}</div>
    {crop_marks_svg(slug_b)}
  </div>
</body>
</html>
"""


def chrome_print_pdf(html_path: Path, pdf_path: Path) -> None:
    cmd = [
        CHROME_BIN,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=2000",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_path}",
        html_path.as_uri(),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Chrome PDF export failed for {html_path}:\n{res.stderr}")


def pdf_to_pngs(pdf_path: Path, out_prefix: Path, dpi: int = 400) -> list[Path]:
    cmd = ["pdftoppm", "-png", "-r", str(dpi), str(pdf_path), str(out_prefix)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"pdftoppm failed for {pdf_path}:\n{res.stderr}")
    return sorted(out_prefix.parent.glob(f"{out_prefix.name}-*.png"))


def build_interactive_preview(cards_meta: list, font_css: str, assets: dict) -> str:
    """Self-contained studio-grade interactive browser showcase for all 3 cards."""
    sections = []
    for c in cards_meta:
        sections.append(f"""
        <section class="card-showcase">
          <div class="card-meta-bar">
            <div>
              <span class="badge">{c['tag']}</span>
              <h2>{c['title']}</h2>
              <p class="subtitle">{c['desc']}</p>
            </div>
            <div class="spec-pills">
              <span>3.5&quot; &times; 2.0&quot; (88.9 &times; 50.8 mm)</span>
              <span>{c['finish']}</span>
            </div>
          </div>
          <div class="faces-grid">
            <div class="face-col">
              <div class="face-label">FRONT FACE</div>
              <div class="card-stage">
                <div class="trim-frame">{c['front']}</div>
              </div>
            </div>
            <div class="face-col">
              <div class="face-label">BACK FACE</div>
              <div class="card-stage">
                <div class="trim-frame">{c['back']}</div>
              </div>
            </div>
          </div>
        </section>
        """)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>MMR Rise — Premium Business Visiting Card Suite</title>
<style>
{font_css}
{SHARED_CARD_CSS}
body {{
  background: #EEF2F8;
  color: #0F1C36;
  padding: 40px 24px 72px;
  font-family: 'Inter', sans-serif;
}}
.wrapper {{
  max-width: 1120px;
  margin: 0 auto;
}}
.hero {{
  background: #01133B;
  color: #FFFFFF;
  border-radius: 20px;
  padding: 36px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  margin-bottom: 34px;
  box-shadow: 0 24px 60px rgba(1, 19, 59, 0.18);
  position: relative;
  overflow: hidden;
}}
.hero::after {{
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 5px;
  background: linear-gradient(90deg, #026EDF 0%, #026EDF 74%, #F87707 74%, #F87707 100%);
}}
.hero h1 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
}}
.hero p {{
  color: #BFE1FD;
  margin-top: 8px;
  font-size: 14px;
  max-width: 600px;
  line-height: 1.55;
}}
.hero-logo {{
  height: 54px;
  width: auto;
}}
.card-showcase {{
  background: #FFFFFF;
  border-radius: 18px;
  padding: 30px 32px 36px;
  margin-bottom: 28px;
  box-shadow: 0 12px 36px rgba(1, 19, 59, 0.06);
  border: 1px solid #DCE5F2;
}}
.card-meta-bar {{
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 18px;
  border-bottom: 1px solid #E8EEF7;
}}
.badge {{
  display: inline-block;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #D7601A;
  background: #FFF3E8;
  padding: 4px 10px;
  border-radius: 99px;
  margin-bottom: 8px;
}}
.card-meta-bar h2 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 20px;
  font-weight: 800;
  color: #01133B;
}}
.subtitle {{
  font-size: 13px;
  color: #52647C;
  margin-top: 4px;
}}
.spec-pills {{
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}}
.spec-pills span {{
  font-size: 11.5px;
  font-weight: 600;
  color: #1A3359;
  background: #F4F7FC;
  border: 1px solid #DCE5F2;
  padding: 6px 12px;
  border-radius: 8px;
}}
.faces-grid {{
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(430px, 1fr));
  gap: 28px;
  justify-items: center;
}}
.face-col {{
  display: flex;
  flex-direction: column;
  align-items: center;
}}
.face-label {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: #64748B;
  margin-bottom: 12px;
}}
.card-stage {{
  padding: 26px;
  background: radial-gradient(circle at 30% 20%, #F8FAFD 0%, #E7EEF8 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}}
.trim-frame {{
  position: relative;
  width: 3.5in;
  height: 2.0in;
  overflow: hidden;
  border-radius: 6px;
  box-shadow: 0 22px 44px -10px rgba(1, 19, 59, 0.28), 0 4px 12px rgba(1, 19, 59, 0.10);
  transform: scale(1.22);
  transform-origin: center;
  margin: 0.24in 0.40in;
}}
.trim-frame > .card-bleed {{
  position: absolute;
  left: -0.125in;
  top: -0.125in;
}}
.swatches {{
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 24px;
}}
.swatch {{
  background: #FFFFFF;
  border: 1px solid #DCE5F2;
  border-radius: 12px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
}}
.swatch-chip {{
  width: 28px;
  height: 28px;
  border-radius: 7px;
  border: 1px solid rgba(0,0,0,0.08);
}}
</style>
</head>
<body>
  <div class="wrapper">
    <header class="hero">
      <div>
        <h1>MMR Rise &mdash; Business Visiting Card Suite</h1>
        <p>Three purpose-crafted executive visiting cards engineered on a unified brand architecture: Senior Executive Minimal, General Audience Full-Details, and MMR Rise Corporate Identity.</p>
      </div>
      <img class="hero-logo" src="{assets['logo_white']}" alt="MMR Rise"/>
    </header>
    {''.join(sections)}
  </div>
</body>
</html>
"""


def build_presentation_deck(cards_meta: list, png_uris: dict, font_css: str, assets: dict) -> str:
    """5-Page Widescreen (13.333in x 7.5in) Executive Client Presentation Deck PDF."""
    card_pages = []
    for idx, c in enumerate(cards_meta, start=1):
        key = c["key"]
        f_uri = png_uris[f"{key}_front"]
        b_uri = png_uris[f"{key}_back"]
        bullets_html = "".join(f"<li><strong>{k}:</strong> {v}</li>" for k, v in c["highlights"])
        card_pages.append(f"""
        <section class="slide">
          <div class="slide-header">
            <div>
              <div class="kicker">CONCEPT 0{idx} &nbsp;&bull;&nbsp; {c['tag'].upper()}</div>
              <h2 class="slide-title">{c['title']}</h2>
            </div>
            <img class="header-logo" src="{assets['logo_color']}" alt="MMR Rise"/>
          </div>

          <div class="mockup-stage">
            <div class="mockup-item">
              <div class="mockup-cap">FRONT SIDE &mdash; 3.5&quot; &times; 2.0&quot;</div>
              <div class="mockup-card"><img src="{f_uri}" alt="{c['title']} Front"/></div>
            </div>
            <div class="mockup-item">
              <div class="mockup-cap">BACK SIDE &mdash; 3.5&quot; &times; 2.0&quot;</div>
              <div class="mockup-card"><img src="{b_uri}" alt="{c['title']} Back"/></div>
            </div>
          </div>

          <div class="rationale-grid">
            <div class="rationale-box">
              <h3>Design Direction &amp; Visual Strategy</h3>
              <ul>{bullets_html}</ul>
            </div>
            <div class="spec-box">
              <h3>Recommended Print Finishing</h3>
              <div class="spec-row"><span>Stock Weight</span><strong>{c['stock']}</strong></div>
              <div class="spec-row"><span>Surface Finish</span><strong>{c['finish']}</strong></div>
              <div class="spec-row"><span>Specialty Effect</span><strong>{c['effect']}</strong></div>
              <div class="spec-row"><span>Trim &amp; Bleed</span><strong>88.9 &times; 50.8 mm (+3.175 mm bleed)</strong></div>
            </div>
          </div>

          <div class="slide-footer">
            <span>MMR Rise &mdash; Brand Identity &amp; Stationery Suite</span>
            <span>Page 0{idx + 1} / 05</span>
          </div>
        </section>
        """)

    # Page 5: Full Suite Overview (all 6 faces at exact 1:1 visual proportion + print production checklist)
    suite_tiles = []
    for c in cards_meta:
        k = c["key"]
        suite_tiles.append(f"""
        <div class="suite-row">
          <div class="suite-label">
            <span class="suite-tag">{c['short_tag']}</span>
            <strong>{c['short_title']}</strong>
            <small>{c['audience']}</small>
          </div>
          <div class="suite-card"><img src="{png_uris[k + '_front']}" alt=""/></div>
          <div class="suite-card"><img src="{png_uris[k + '_back']}" alt=""/></div>
        </div>
        """)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>MMR Rise — Business Visiting Cards Presentation</title>
<style>
{font_css}
* {{
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}}
@page {{
  size: 13.333in 7.5in;
  margin: 0;
}}
body {{
  font-family: 'Inter', sans-serif;
  color: #0F1C36;
  background: #FFFFFF;
}}
.slide {{
  position: relative;
  width: 13.333in;
  height: 7.5in;
  padding: 0.48in 0.62in 0.56in;
  background: #F7F9FD;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}
.slide:last-child {{
  page-break-after: auto;
  break-after: auto;
}}

/* Slide 1: Executive Cover */
.cover {{
  background: #01133B;
  color: #FFFFFF;
  padding: 0.62in 0.72in;
}}
.cover-bg {{
  position: absolute;
  inset: 0;
  z-index: 0;
}}
.cover-content {{
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}
.cover-top {{
  display: flex;
  justify-content: space-between;
  align-items: center;
}}
.cover-logo {{
  height: 0.64in;
  width: auto;
}}
.cover-pill {{
  border: 1px solid rgba(191, 225, 253, 0.30);
  background: rgba(255, 255, 255, 0.06);
  padding: 7px 16px;
  border-radius: 99px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 9pt;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #BFE1FD;
}}
.cover-mid {{
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 0.55in;
  align-items: center;
}}
.cover-kicker {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 10pt;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: #F87707;
  text-transform: uppercase;
  margin-bottom: 0.16in;
}}
.cover h1 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 36pt;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: #FFFFFF;
}}
.cover-sub {{
  margin-top: 0.20in;
  font-size: 11.5pt;
  line-height: 1.62;
  color: #D2E1F7;
  max-width: 6.2in;
}}
.brand-panel {{
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(191, 225, 253, 0.18);
  border-radius: 16px;
  padding: 0.28in 0.30in;
}}
.brand-panel h3 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 9.5pt;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #BFE1FD;
  margin-bottom: 0.16in;
}}
.palette-grid {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.14in;
}}
.pal-card {{
  display: flex;
  align-items: center;
  gap: 0.12in;
  background: rgba(1, 19, 59, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 10px;
  padding: 0.10in 0.12in;
}}
.pal-dot {{
  width: 0.34in;
  height: 0.34in;
  border-radius: 7px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
}}
.pal-name {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.5pt;
  font-weight: 700;
  color: #FFFFFF;
}}
.pal-code {{
  font-size: 6.5pt;
  color: #BFE1FD;
  margin-top: 2px;
  white-space: nowrap;
}}
.typo-box {{
  margin-top: 0.16in;
  padding-top: 0.14in;
  border-top: 1px solid rgba(191, 225, 253, 0.15);
  display: flex;
  justify-content: space-between;
  font-size: 8.5pt;
  color: #DCE8FA;
}}
.cover-bottom {{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 0.18in;
  border-top: 1px solid rgba(191, 225, 253, 0.18);
  font-size: 9pt;
  color: #9FB7DC;
}}
.cover-triad {{
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 0.10in;
  z-index: 3;
}}

/* Concept Slides (Pages 2-4) */
.slide-header {{
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-bottom: 0.14in;
  border-bottom: 1.5px solid #DCE5F2;
}}
.kicker {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.5pt;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: #D7601A;
  margin-bottom: 4px;
}}
.slide-title {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 21pt;
  font-weight: 800;
  color: #01133B;
  letter-spacing: -0.02em;
}}
.header-logo {{
  height: 0.40in;
  width: auto;
}}
.mockup-stage {{
  background: linear-gradient(135deg, #E8EFFA 0%, #F1F5FC 55%, #E3ECF8 100%);
  border: 1px solid #D6E1F2;
  border-radius: 16px;
  padding: 0.30in 0.42in 0.34in;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.48in;
  align-items: center;
  justify-items: center;
}}
.mockup-item {{
  display: flex;
  flex-direction: column;
  align-items: center;
}}
.mockup-cap {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8pt;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: #52647C;
  margin-bottom: 0.12in;
}}
.mockup-card {{
  width: 5.15in;
  height: 2.943in;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 22px 46px -10px rgba(1, 19, 59, 0.30), 0 4px 12px rgba(1, 19, 59, 0.10);
  background: #FFFFFF;
}}
.mockup-card img {{
  width: 100%;
  height: 100%;
  display: block;
}}
.rationale-grid {{
  display: grid;
  grid-template-columns: 1.32fr 0.68fr;
  gap: 0.26in;
}}
.rationale-box, .spec-box {{
  background: #FFFFFF;
  border: 1px solid #DCE5F2;
  border-radius: 12px;
  padding: 0.18in 0.24in;
}}
.rationale-box h3, .spec-box h3 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 9.5pt;
  font-weight: 800;
  color: #01133B;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 0.10in;
  padding-bottom: 0.06in;
  border-bottom: 1px solid #EDF2FA;
}}
.rationale-box ul {{
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.065in;
}}
.rationale-box li {{
  font-size: 8.6pt;
  line-height: 1.42;
  color: #334155;
  padding-left: 0.15in;
  position: relative;
}}
.rationale-box li::before {{
  content: "";
  position: absolute;
  left: 0;
  top: 5.5pt;
  width: 5pt;
  height: 5pt;
  border-radius: 1pt;
  background: #F87707;
}}
.rationale-box li strong {{
  color: #01133B;
}}
.spec-row {{
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 8.2pt;
  padding: 0.05in 0;
  border-bottom: 1px solid #F1F5F9;
  gap: 10px;
}}
.spec-row:last-child {{ border-bottom: none; }}
.spec-row span {{ color: #64748B; }}
.spec-row strong {{ color: #01133B; text-align: right; font-weight: 600; }}

.slide-footer {{
  display: flex;
  justify-content: space-between;
  font-size: 8pt;
  color: #64748B;
  padding-top: 0.08in;
}}

/* Slide 5: Complete Suite & Production Matrix */
.suite-grid {{
  display: flex;
  flex-direction: column;
  gap: 0.11in;
}}
.suite-row {{
  display: grid;
  grid-template-columns: 2.35in 2.85in 2.85in;
  gap: 0.24in;
  align-items: center;
  background: #FFFFFF;
  border: 1px solid #DCE5F2;
  border-radius: 12px;
  padding: 0.10in 0.18in;
}}
.suite-label {{
  display: flex;
  flex-direction: column;
  gap: 3px;
}}
.suite-tag {{
  display: inline-block;
  width: fit-content;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7pt;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #D7601A;
  background: #FFF3E8;
  padding: 2px 8px;
  border-radius: 99px;
}}
.suite-label strong {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 10.2pt;
  color: #01133B;
}}
.suite-label small {{
  font-size: 7.6pt;
  color: #52647C;
  line-height: 1.32;
}}
.suite-card {{
  width: 2.72in;
  height: 1.554in;
  border-radius: 5px;
  overflow: hidden;
  box-shadow: 0 8px 18px rgba(1, 19, 59, 0.15);
  border: 0.5pt solid #DCE5F2;
}}
.suite-card img {{
  width: 100%;
  height: 100%;
  display: block;
}}
.p5-layout {{
  display: grid;
  grid-template-columns: 8.95in 1fr;
  gap: 0.24in;
  align-items: stretch;
}}
.prod-card {{
  background: #01133B;
  color: #FFFFFF;
  border-radius: 14px;
  padding: 0.18in 0.20in;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}
.prod-card h3 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 9pt;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #F87707;
  margin-bottom: 0.08in;
}}
.prod-item {{
  padding: 0.06in 0;
  border-bottom: 1px solid rgba(191, 225, 253, 0.14);
}}
.prod-item:last-child {{ border-bottom: none; }}
.prod-item .k {{
  font-size: 7.2pt;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #BFE1FD;
}}
.prod-item .v {{
  font-size: 8.2pt;
  color: #FFFFFF;
  margin-top: 2px;
  line-height: 1.35;
}}
</style>
</head>
<body>
  <!-- PAGE 1: COVER & BRAND ARCHITECTURE -->
  <section class="slide cover">
    <svg class="cover-bg" viewBox="0 0 1333 750" preserveAspectRatio="none">
      <defs>
        <linearGradient id="covGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#092461" stop-opacity="0.60"/>
          <stop offset="100%" stop-color="#01133B" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon points="820,0 1333,0 1333,750 610,750" fill="url(#covGrad)"/>
      <line x1="610" y1="750" x2="820" y2="0" stroke="#026EDF" stroke-opacity="0.24" stroke-width="1.5"/>
    </svg>
    <div class="cover-triad">{svg_triad_bar_horizontal(60, 22)}</div>

    <div class="cover-content">
      <div class="cover-top">
        <img class="cover-logo" src="{assets['logo_white']}" alt="MMR Rise"/>
        <div class="cover-pill">BRAND STATIONERY &amp; PRINT SUITE</div>
      </div>

      <div class="cover-mid">
        <div>
          <div class="cover-kicker">Premium Business Visiting Cards</div>
          <h1>Three Distinct Cards.<br/>One Unmistakable Brand.</h1>
          <p class="cover-sub">
            Engineered for <strong>M Mukhlesur Rahman, PCC</strong> and <strong>MMR Rise</strong> &mdash; combining executive restraint, high-clarity general-audience credibility, and bold corporate identity on a unified geometric grid derived directly from the MMR Rise brand mark.
          </p>
        </div>

        <div class="brand-panel">
          <h3>Official Brand Palette &amp; Print Values</h3>
          <div class="palette-grid">
            <div class="pal-card">
              <div class="pal-dot" style="background:#01133B"></div>
              <div>
                <div class="pal-name">Midnight Navy</div>
                <div class="pal-code">#01133B &bull; C100 M88 Y40 K65</div>
              </div>
            </div>
            <div class="pal-card">
              <div class="pal-dot" style="background:#026EDF"></div>
              <div>
                <div class="pal-name">Electric Azure</div>
                <div class="pal-code">#026EDF &bull; C92 M50 Y0 K0</div>
              </div>
            </div>
            <div class="pal-card">
              <div class="pal-dot" style="background:#F87707"></div>
              <div>
                <div class="pal-name">Rise Orange</div>
                <div class="pal-code">#F87707 &bull; C0 M62 Y99 K0</div>
              </div>
            </div>
            <div class="pal-card">
              <div class="pal-dot" style="background:#BFE1FD"></div>
              <div>
                <div class="pal-name">Sky Accent</div>
                <div class="pal-code">#BFE1FD &bull; C24 M6 Y0 K0</div>
              </div>
            </div>
          </div>
          <div class="typo-box">
            <div><strong>Display:</strong> Plus Jakarta Sans (600&ndash;800)</div>
            <div><strong>Body &amp; Numerals:</strong> Inter (400&ndash;600)</div>
          </div>
        </div>
      </div>

      <div class="cover-bottom">
        <span>Standard US/Intl Business Card &bull; 3.5&quot; &times; 2.0&quot; (88.9 &times; 50.8 mm) &bull; 0.125&quot; (3.175 mm) Bleed Ready</span>
        <span>MMRRISE.COM &nbsp;|&nbsp; Page 01 / 05</span>
      </div>
    </div>
  </section>

  {''.join(card_pages)}

  <!-- PAGE 5: COMPLETE SUITE COMPARISON & PRODUCTION CHECKLIST -->
  <section class="slide">
    <div class="slide-header">
      <div>
        <div class="kicker">COMPLETE STATIONERY SYSTEM &nbsp;&bull;&nbsp; PRODUCTION READY</div>
        <h2 class="slide-title">Side-by-Side Suite Overview &amp; Print Specifications</h2>
      </div>
      <img class="header-logo" src="{assets['logo_color']}" alt="MMR Rise"/>
    </div>

    <div class="p5-layout">
      <div class="suite-grid">
        {''.join(suite_tiles)}
      </div>

      <div class="prod-card">
        <div>
          <h3>Press Checklist</h3>
          <div class="prod-item">
            <div class="k">Trim Size</div>
            <div class="v">3.5&quot; &times; 2.0&quot; (88.9 &times; 50.8 mm)</div>
          </div>
          <div class="prod-item">
            <div class="k">Bleed &amp; Safe Zone</div>
            <div class="v">0.125&quot; (3.175 mm) bleed on all 4 sides; 0.18&quot; safe text inset</div>
          </div>
          <div class="prod-item">
            <div class="k">Paper Stock</div>
            <div class="v">350&ndash;400 GSM Silk Art Card or Uncoated Cotton Board</div>
          </div>
          <div class="prod-item">
            <div class="k">Lamination</div>
            <div class="v">Soft-Touch Velvet Matte (both sides) for fingerprint-free navy</div>
          </div>
          <div class="prod-item">
            <div class="k">Spot UV Accent</div>
            <div class="v">Raised Spot UV on white back logo &amp; subtle front emblem</div>
          </div>
          <div class="prod-item">
            <div class="k">Included Files</div>
            <div class="v">Print-Ready PDFs (crop marks), Trim PDFs, 400 DPI PNGs &amp; Editable HTML</div>
          </div>
        </div>
        <div style="font-size:7.5pt; color:#BFE1FD; padding-top:0.10in; border-top:1px solid rgba(191,225,253,0.16);">
          Folder: <code style="color:#FFFFFF;">docs/business-cards/</code>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>MMR Rise &mdash; Brand Identity &amp; Stationery Suite</span>
      <span>Page 05 / 05</span>
    </div>
  </section>
</body>
</html>
"""


def main():
    SOURCE_DIR.mkdir(parents=True, exist_ok=True)
    PRINT_DIR.mkdir(parents=True, exist_ok=True)
    DIGITAL_DIR.mkdir(parents=True, exist_ok=True)

    font_css = build_font_css()
    assets = load_assets()

    c1_f, c1_b = card1_faces(assets)
    c2_f, c2_b = card2_faces(assets)
    c3_f, c3_b = card3_faces(assets)

    cards_meta = [
        {
            "key": "card1",
            "slug": "Card-1-Premium-Executive",
            "source_file": "card-1-premium-executive.html",
            "tag": "Premium Business Card (Senior)",
            "short_tag": "Card 01 · Senior",
            "title": "Premium Executive Card — M Mukhlesur Rahman, PCC",
            "short_title": "Premium Executive Card",
            "audience": "C-Suite executives, board directors & VIP partners",
            "desc": "Designed for premium business professionals and boardroom introductions — minimal, restrained, and effortlessly authoritative.",
            "stock": "400 GSM Uncoated Cotton / Velvet Board",
            "finish": "Soft-Touch Velvet Matte Lamination",
            "effect": "Raised Spot UV on Back Logo + Blind Deboss Watermark",
            "highlights": [
                ("Boardroom Restraint", "Over 40% open negative space crowned by a tailored top-edge triad ribbon echoing the MMR Rise upward angle."),
                ("Minimal Essential Info", "Clean executive hierarchy focusing exclusively on Founder identity, PCC credential, direct phone & email, and four core practice pillars."),
                ("Commanding Navy Reverse", "Full-bleed Midnight Navy (#01133B) with tone-on-tone diagonal facets, centered white logo, generously tracked MMRRISE.COM, and office contact line."),
            ],
            "front": c1_f,
            "back": c1_b,
        },
        {
            "key": "card2",
            "slug": "Card-2-General-Audience",
            "source_file": "card-2-general-audience.html",
            "tag": "General Audience Card (Full Details)",
            "short_tag": "Card 02 · Public",
            "title": "General Audience Card — Full Credentials & Services",
            "short_title": "General Audience Card",
            "audience": "Workshops, keynotes, conferences & public networking",
            "desc": "Built for general public, seminar participants, and broader networking — presenting full credentials, specialties, and instant QR connection cleanly.",
            "stock": "350 GSM Art Card (Premium Matte)",
            "finish": "Matte Lamination (Both Sides)",
            "effect": "Optional Gloss Spot UV on Front & Back Logo",
            "highlights": [
                ("4-Tier Visual Hierarchy", "Separates Name, Role, Core Specialties, and Academic/Global Credentials (BUET, IBA-DU, PMP, PgMP, PfMP, DTM) into a crisp scannable structure."),
                ("Instant Digital Bridge", "Clean, scannable vector QR code linking directly to mmrrise.com balances the lower-right space without cluttering contact details."),
                ("Structured Service Overview", "Midnight Navy reverse presents all four MMR Rise core pillars with high-contrast orange markers, web pill badge, and direct office contacts."),
            ],
            "front": c2_f,
            "back": c2_b,
        },
        {
            "key": "card3",
            "slug": "Card-3-Company-Identity",
            "source_file": "card-3-company-identity.html",
            "tag": "Company Card (Corporate Identity)",
            "short_tag": "Card 03 · Company",
            "title": "Company Identity Card — MMR Rise Flagship",
            "short_title": "MMR Rise Company Card",
            "audience": "Corporate kits, events, booths, reception & partners",
            "desc": "Represents MMR Rise as an institutional brand — bold hero wordmark, crisp five-pillar capabilities strip, and a Swiss-grid service matrix on the reverse.",
            "stock": "350–400 GSM Silk Art Card",
            "finish": "Velvet Matte Lamination",
            "effect": "Raised Spot UV on Hero Logo & Kinetic Bottom Triad Bar",
            "highlights": [
                ("Flagship Brand Presence", "Hero full-color MMR RISE logo paired with a clean framed QR badge and a full-width structured five-pillar capabilities band."),
                ("Zero-Clutter Contact Bar", "Uniformly aligned corporate phone, email, and web address with crisp vector icons (eliminating default hyperlink styling and uneven spacing)."),
                ("Swiss Tabular Reverse", "Replaces ragged bullets with a precision 2-column 'WHAT WE DO' matrix aligning all five service verticals cleanly for instant executive readability."),
            ],
            "front": c3_f,
            "back": c3_b,
        },
    ]

    png_uris = {}

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        for c in cards_meta:
            # 1. Save editable source HTML (exact trim view)
            trim_html = build_trim_doc(c["title"], c["front"], c["back"], font_css)
            src_html_path = SOURCE_DIR / c["source_file"]
            src_html_path.write_text(trim_html, encoding="utf-8")

            # 2. Export Exact-Trim PDF (3.5" x 2.0", 2 pages)
            trim_pdf = DIGITAL_DIR / f"{c['slug']}-Trim.pdf"
            chrome_print_pdf(src_html_path, trim_pdf)

            # 3. Render 400 DPI PNGs (1400 x 800 px) directly from vector Trim PDF
            png_prefix = tmp / c["key"]
            rendered_pngs = pdf_to_pngs(trim_pdf, png_prefix, dpi=400)
            if len(rendered_pngs) != 2:
                raise RuntimeError(f"Expected 2 pages for {trim_pdf}, got {len(rendered_pngs)}")
            front_png = DIGITAL_DIR / f"{c['slug']}-Front.png"
            back_png = DIGITAL_DIR / f"{c['slug']}-Back.png"
            front_png.write_bytes(rendered_pngs[0].read_bytes())
            back_png.write_bytes(rendered_pngs[1].read_bytes())

            png_uris[f"{c['key']}_front"] = b64_file(front_png, "image/png")
            png_uris[f"{c['key']}_back"] = b64_file(back_png, "image/png")

            # 4. Export Press-Ready PDF with 0.125" Bleed & Hairline Crop Marks
            press_html = build_press_doc(
                f"MMR RISE — {c['short_title'].upper()}", c["front"], c["back"], font_css
            )
            press_html_path = tmp / f"{c['key']}_press.html"
            press_html_path.write_text(press_html, encoding="utf-8")
            press_pdf = PRINT_DIR / f"{c['slug']}-PrintReady.pdf"
            chrome_print_pdf(press_html_path, press_pdf)

            print(f"Generated {c['slug']}: Trim PDF, 400 DPI Front/Back PNGs, Print-Ready PDF")

        # 5. Interactive Browser Preview
        preview_html = build_interactive_preview(cards_meta, font_css, assets)
        (BASE_DIR / "preview-all-cards.html").write_text(preview_html, encoding="utf-8")
        print("Generated preview-all-cards.html")

        # 6. Client Presentation Deck PDF
        deck_html = build_presentation_deck(cards_meta, png_uris, font_css, assets)
        deck_html_path = tmp / "presentation.html"
        deck_html_path.write_text(deck_html, encoding="utf-8")
        deck_pdf = DOCS_DIR / "MMR-Rise-Business-Cards-Presentation.pdf"
        chrome_print_pdf(deck_html_path, deck_pdf)
        print(f"Generated {deck_pdf}")


if __name__ == "__main__":
    main()
