#!/usr/bin/env python3
"""
MMR Rise — Corporate Letterhead Stationery Suite Generator
Generates:
  1. Print-Ready A4 PDF (210x297mm + 3mm Bleed & Hairline Crop Marks) — Blank Page 1 + Continuation Page 2
  2. Exact-Trim Digital A4 PDF (Blank Page 1 + Continuation Page 2) + 300 DPI PNGs (2480x3508 px)
  3. Sample Official Letter PDF (Demonstrating real typography, margins & signature block)
  4. Client Presentation Sheet PDF (Side-by-side Blank vs Sample Letter + Specs)
  5. Native Editable Microsoft Word / Google Docs (.docx) Letterhead Template with real Header & Footer
"""

import base64
import io
import os
import subprocess
import tempfile
import zipfile
from pathlib import Path
from PIL import Image, ImageDraw

DOCS_DIR = Path("/home/sojib/mmr/mmr-rise/docs")
LH_DIR = DOCS_DIR / "letterhead"
PRINT_DIR = LH_DIR / "print-ready"
DIGITAL_DIR = LH_DIR / "digital"
EDITABLE_DIR = LH_DIR / "editable"
SOURCE_DIR = LH_DIR / "source"

CARD_ASSETS = DOCS_DIR / "business-cards" / "source" / "assets"
FONTS_DIR = CARD_ASSETS / "fonts"
CHROME_BIN = "/usr/bin/google-chrome"


def b64(path: Path, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('ascii')}"


def font_css() -> str:
    specs = [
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
    return "\n".join(
        f"@font-face {{ font-family:'{fam}'; font-weight:{wt}; font-style:normal; "
        f"font-display:block; src:url('{b64(FONTS_DIR / fn, 'font/woff2')}') format('woff2'); }}"
        for fam, wt, fn in specs
    )


def load_assets() -> dict:
    return {
        "logo_color": b64(CARD_ASSETS / "mmr-rise-logo-color.png", "image/png"),
        "logo_white": b64(CARD_ASSETS / "mmr-rise-logo-white.png", "image/png"),
        "icon_navy": b64(CARD_ASSETS / "mmr-rise-icon-navy.png", "image/png"),
        "icon_color": b64(CARD_ASSETS / "mmr-rise-icon-color.png", "image/png"),
        "qr_light": b64(CARD_ASSETS / "qr-mmrrise.svg", "image/svg+xml"),
    }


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

ICON_PIN = (
    '<svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" '
    'stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'
    '<path d="M8 14s4.5-4.1 4.5-7.4a4.5 4.5 0 1 0-9 0C3.5 9.9 8 14 8 14z"/>'
    '<circle cx="8" cy="6.6" r="1.5"/>'
    "</svg>"
)


def svg_triad_bar(navy_pct=65, blue_pct=18) -> str:
    """Signature MMR Rise angled 3-tone kinetic bar (Navy -> Azure -> Orange)."""
    x1 = int(1000 * navy_pct / 100)
    x2 = int(1000 * (navy_pct + blue_pct) / 100)
    slant = 22
    return f"""
    <svg width="100%" height="100%" viewBox="0 0 1000 20" preserveAspectRatio="none" style="display:block">
      <rect x="0" y="0" width="1000" height="20" fill="#F87707"/>
      <polygon points="0,0 {x2+slant},0 {x2},20 0,20" fill="#026EDF"/>
      <polygon points="0,0 {x1+slant},0 {x1},20 0,20" fill="#01133B"/>
    </svg>
    """


# A4 Trim:  210mm x 297mm
# Bleed:    3mm on all 4 sides -> Bleed box = 216mm x 303mm
# Press:    230mm x 317mm (7mm outside bleed for crisp hairline crop marks + slug)
SHARED_LH_CSS = """
:root {
  --navy: #01133B;
  --blue: #026EDF;
  --orange: #F87707;
  --amber: #D7601A;
  --ink: #0F1C36;
  --slate: #334155;
  --muted: #64748B;
  --hairline: #DCE5F2;
  --surface: #F6F9FD;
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
  width: 8.5pt;
  height: 8.5pt;
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}

/* Full bleed sheet (216mm x 303mm) */
.lh-bleed {
  position: relative;
  width: 216mm;
  height: 303mm;
  background: #FFFFFF;
  overflow: hidden;
}

/* Trim box centered inside bleed (210mm x 297mm) */
.lh-trim {
  position: absolute;
  left: 3mm;
  top: 3mm;
  width: 210mm;
  height: 297mm;
  z-index: 5;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

/* PRIMARY HEADER (PAGE 1) */
.lh-header {
  padding: 15mm 19mm 6mm 19mm;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 10mm;
  position: relative;
}
.lh-header::after {
  content: "";
  position: absolute;
  left: 19mm;
  right: 19mm;
  bottom: 0;
  height: 0.9pt;
  background: linear-gradient(90deg, #F87707 0%, #F87707 24%, #026EDF 42%, #DCE5F2 100%);
}
.lh-brand-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3mm;
}
.lh-logo {
  height: 16mm;
  width: auto;
  max-width: 100%;
  align-self: flex-start;
  object-fit: contain;
  display: block;
}
.lh-pillars {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 6.35pt;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: #475872;
  white-space: nowrap;
}
.lh-pillars .sep {
  color: var(--orange);
  font-weight: 800;
  margin: 0 3.5pt;
}

.lh-office-col {
  text-align: right;
  padding-right: 3.5mm;
  border-right: 2pt solid var(--navy);
  display: flex;
  flex-direction: column;
  gap: 1.3mm;
}
.lh-office-name {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 9pt;
  font-weight: 800;
  color: var(--navy);
  letter-spacing: 0.01em;
}
.lh-office-line {
  font-size: 7.4pt;
  font-weight: 500;
  color: #475872;
  font-variant-numeric: tabular-nums;
}
.lh-office-line strong {
  color: var(--ink);
  font-weight: 600;
}
.lh-office-web {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7.5pt;
  font-weight: 700;
  color: var(--blue);
  letter-spacing: 0.03em;
}

/* Subtle architectural emblem watermark */
.lh-wm {
  position: absolute;
  right: -12mm;
  bottom: 34mm;
  height: 112mm;
  opacity: 0.028;
  z-index: 2;
  pointer-events: none;
  user-select: none;
}

/* CONTINUATION HEADER (PAGE 2) */
.lh-cont-header {
  padding: 13mm 19mm 4.5mm 19mm;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 0.75pt solid var(--hairline);
  margin: 0 19mm;
  padding-left: 0;
  padding-right: 0;
}
.lh-cont-logo {
  height: 9.5mm;
  width: auto;
  display: block;
}
.lh-cont-meta {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 7pt;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
}

/* BODY WRITING AREA */
.lh-body {
  flex: 1;
  padding: 11mm 20mm 10mm 20mm;
  display: flex;
  flex-direction: column;
}

/* SAMPLE LETTER TYPOGRAPHY */
.letter-top-meta {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 8.6pt;
  color: var(--slate);
  margin-bottom: 8mm;
}
.letter-top-meta strong {
  color: var(--navy);
  font-weight: 600;
}
.letter-to {
  font-size: 9.2pt;
  line-height: 1.52;
  color: var(--ink);
  margin-bottom: 7mm;
}
.letter-to strong {
  font-family: 'Plus Jakarta Sans', sans-serif;
  color: var(--navy);
}
.letter-subject {
  background: var(--surface);
  border-left: 2.5pt solid var(--orange);
  padding: 2.8mm 4mm;
  border-radius: 0 3pt 3pt 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 9.6pt;
  font-weight: 700;
  color: var(--navy);
  margin-bottom: 6.5mm;
}
.letter-prose {
  font-size: 9.2pt;
  line-height: 1.66;
  color: #1E293B;
  display: flex;
  flex-direction: column;
  gap: 4.2mm;
}
.letter-bullets {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 2.2mm;
  margin: 1mm 0 1mm 2mm;
}
.letter-bullets li {
  position: relative;
  padding-left: 5mm;
  font-size: 9pt;
  line-height: 1.52;
}
.letter-bullets li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 5.2pt;
  width: 4pt;
  height: 4pt;
  border-radius: 1pt;
  background: var(--orange);
}
.letter-bullets li strong {
  color: var(--navy);
}
.letter-sign {
  margin-top: 9mm;
  display: flex;
  flex-direction: column;
  gap: 1.2mm;
}
.letter-sign .regards {
  font-size: 9.2pt;
  color: var(--slate);
  margin-bottom: 10mm;
}
.letter-sign .sig-line {
  width: 50mm;
  border-bottom: 0.75pt solid #94A3B8;
  margin-bottom: 2mm;
}
.letter-sign .sig-name {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 10.5pt;
  font-weight: 800;
  color: var(--navy);
}
.letter-sign .sig-name span {
  color: var(--blue);
  font-weight: 700;
}
.letter-sign .sig-role {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.6pt;
  font-weight: 600;
  color: var(--amber);
}
.letter-sign .sig-creds {
  font-size: 7.4pt;
  color: var(--muted);
  margin-top: 0.5mm;
}

/* FOOTER (PAGE 1 & 2) */
.lh-footer {
  padding: 5mm 19mm 12mm 19mm;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8mm;
  position: relative;
}
.lh-footer::before {
  content: "";
  position: absolute;
  left: 19mm;
  right: 19mm;
  top: 0;
  height: 0.7pt;
  background: var(--hairline);
}
.lh-foot-left {
  display: flex;
  flex-direction: column;
  gap: 2mm;
}
.lh-foot-motto {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.2pt;
  font-weight: 700;
  color: var(--navy);
  letter-spacing: 0.01em;
}
.lh-foot-motto span {
  color: var(--amber);
}
.lh-foot-contacts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5.5mm;
}
.lh-foot-item {
  display: inline-flex;
  align-items: center;
  gap: 1.8mm;
  font-size: 7.4pt;
  font-weight: 500;
  color: #334155;
  font-variant-numeric: tabular-nums;
}
.lh-foot-item .ic {
  color: var(--blue);
  width: 8.2pt;
  height: 8.2pt;
}
.lh-foot-qr {
  display: flex;
  align-items: center;
  gap: 2.5mm;
}
.lh-foot-qr-box {
  width: 12.5mm;
  height: 12.5mm;
  padding: 1mm;
  border: 0.65pt solid var(--hairline);
  border-radius: 2.5pt;
  background: #FFFFFF;
}
.lh-foot-qr-box img {
  width: 100%;
  height: 100%;
  display: block;
}
"""


def letterhead_page1_html(a: dict, body_html: str = "") -> str:
    return f"""
    <div class="lh-bleed">
      <img class="lh-wm" src="{a['icon_navy']}" alt=""/>

      <div class="lh-trim">
        <header class="lh-header">
          <div class="lh-brand-col">
            <img class="lh-logo" src="{a['logo_color']}" alt="MMR Rise"/>
            <div class="lh-pillars">
              Coaching<span class="sep">&middot;</span>Training<span class="sep">&middot;</span>Advisory<span class="sep">&middot;</span>Speaking<span class="sep">&middot;</span>Business Partnering
            </div>
          </div>

          <div class="lh-office-col">
            <div class="lh-office-name">MMR Rise</div>
            <div class="lh-office-line">Dhaka, Bangladesh</div>
            <div class="lh-office-line"><strong>+880 1987 979797</strong> &nbsp;|&nbsp; contact&#64;mmrrise.com</div>
            <div class="lh-office-web">mmrrise.com</div>
          </div>
        </header>

        <main class="lh-body">
          {body_html}
        </main>

        <footer class="lh-footer">
          <div class="lh-foot-left">
            <div class="lh-foot-motto">Rise as a leader. <span>Rise as an organization.</span></div>
            <div class="lh-foot-contacts">
              <span class="lh-foot-item">{ICON_PHONE}<span>+880 1987 979797</span></span>
              <span class="lh-foot-item">{ICON_MAIL}<span>contact&#64;mmrrise.com</span></span>
              <span class="lh-foot-item">{ICON_GLOBE}<span>mmrrise.com</span></span>
              <span class="lh-foot-item">{ICON_PIN}<span>Dhaka, Bangladesh</span></span>
            </div>
          </div>
          <div class="lh-foot-qr">
            <div class="lh-foot-qr-box"><img src="{a['qr_light']}" alt="QR"/></div>
          </div>
        </footer>
      </div>
    </div>
    """


def letterhead_continuation_html(a: dict, body_html: str = "") -> str:
    return f"""
    <div class="lh-bleed">
      <img class="lh-wm" src="{a['icon_navy']}" alt=""/>

      <div class="lh-trim">
        <header class="lh-cont-header">
          <img class="lh-cont-logo" src="{a['logo_color']}" alt="MMR Rise"/>
          <div class="lh-cont-meta">MMR Rise &nbsp;&bull;&nbsp; Official Correspondence &nbsp;&bull;&nbsp; Continuation Sheet</div>
        </header>

        <main class="lh-body">
          {body_html}
        </main>

        <footer class="lh-footer">
          <div class="lh-foot-left">
            <div class="lh-foot-contacts">
              <span class="lh-foot-item">{ICON_PHONE}<span>+880 1987 979797</span></span>
              <span class="lh-foot-item">{ICON_MAIL}<span>contact&#64;mmrrise.com</span></span>
              <span class="lh-foot-item">{ICON_GLOBE}<span>mmrrise.com</span></span>
            </div>
          </div>
          <div class="lh-cont-meta" style="font-size:6.6pt">Rise as a leader. Rise as an organization.</div>
        </footer>
      </div>
    </div>
    """


SAMPLE_LETTER_BODY = """
  <div class="letter-top-meta">
    <div><strong>Ref:</strong> MMR/ADV/2026/104</div>
    <div><strong>Date:</strong> December 28, 2026</div>
  </div>

  <div class="letter-to">
    <strong>To:</strong><br/>
    Chief Executive Officer &amp; Head of Human Resources<br/>
    Partner Organization<br/>
    Dhaka, Bangladesh
  </div>

  <div class="letter-subject">
    Subject: Executive Leadership Coaching &amp; Organizational Capability Proposal
  </div>

  <div class="letter-prose">
    <p>Dear Leadership Team,</p>
    <p>
      Thank you for the constructive conversation regarding your leadership agenda for the upcoming year. At <strong>MMR Rise</strong>, we partner closely with boards, CXOs, rising functional heads, and HR leaders to build executive capability that delivers sustained business impact and earns lasting organizational trust.
    </p>
    <p>
      Based on our initial discussion, we propose a disciplined, confidential engagement structured around three core deliverables:
    </p>
    <ul class="letter-bullets">
      <li><strong>Executive &amp; Leadership Coaching:</strong> Structured 1-on-1 ICF-standard coaching retainers focused on strategic judgment, boardroom presence, and stakeholder alignment.</li>
      <li><strong>Customized Corporate Training:</strong> Practical, case-driven leadership and project portfolio workshops tailored to your senior and mid-level management teams.</li>
      <li><strong>Strategic Advisory &amp; Governance Review:</strong> Quarterly executive alignment reviews with clear milestones, measurable outcomes, and strict confidentiality.</li>
    </ul>
    <p>
      We would be delighted to refine the program calendar and scope with your executive team during a brief 20-minute alignment call. Please feel free to reach our office directly at <strong>+880 1987 979797</strong> or <strong>contact&#64;mmrrise.com</strong>.
    </p>
    <p>We look forward to partnering with you as your leaders and organization rise to their next chapter.</p>
  </div>

  <div class="letter-sign">
    <div class="regards">Warm regards,</div>
    <div class="sig-line"></div>
    <div class="sig-name">M Mukhlesur Rahman, <span>PCC</span></div>
    <div class="sig-role">Founder, MMR Rise</div>
    <div class="sig-creds">B.Sc. EEE (BUET) &middot; MBA (IBA, DU) &middot; PMP &middot; PgMP &middot; PfMP &middot; DTM &nbsp;|&nbsp; mmr&#64;mmrrise.com</div>
  </div>
"""


def build_trim_doc(title: str, pages_html: list[str], fcss: str) -> str:
    blocks = "".join(f'<div class="trim-page">{p}</div>' for p in pages_html)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>{title}</title>
<style>
{fcss}
{SHARED_LH_CSS}
@page {{ size: 210mm 297mm; margin: 0; }}
html, body {{ width: 210mm; margin: 0; padding: 0; background: #FFFFFF; }}
.trim-page {{
  position: relative;
  width: 210mm;
  height: 297mm;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
}}
.trim-page:last-child {{ page-break-after: auto; break-after: auto; }}
.trim-page > .lh-bleed {{
  position: absolute;
  left: -3mm;
  top: -3mm;
}}
</style>
</head>
<body>{blocks}</body>
</html>
"""


def a4_crop_marks_svg(slug: str) -> str:
    """
    Press sheet: 230mm x 317mm (1mm = 1 SVG unit)
    Bleed box (216mm x 303mm): x=[7..223], y=[7..310]
    Trim box  (210mm x 297mm): x=[10..220], y=[10..307]
    Crop ticks sit completely outside bleed box (gap 1.5mm beyond bleed).
    """
    return f"""
    <svg class="crop-overlay" viewBox="0 0 230 317" width="230mm" height="317mm" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#000000" stroke-width="0.18" fill="none">
        <!-- Top-Left -->
        <line x1="10" y1="1.5" x2="10" y2="5.5"/>
        <line x1="1.5" y1="10" x2="5.5" y2="10"/>
        <!-- Top-Right -->
        <line x1="220" y1="1.5" x2="220" y2="5.5"/>
        <line x1="224.5" y1="10" x2="228.5" y2="10"/>
        <!-- Bottom-Left -->
        <line x1="10" y1="311.5" x2="10" y2="315.5"/>
        <line x1="1.5" y1="307" x2="5.5" y2="307"/>
        <!-- Bottom-Right -->
        <line x1="220" y1="311.5" x2="220" y2="315.5"/>
        <line x1="224.5" y1="307" x2="228.5" y2="307"/>
      </g>
      <g stroke="#026EDF" stroke-opacity="0.45" stroke-width="0.12" stroke-dasharray="0.8 0.8" fill="none">
        <line x1="7" y1="2.5" x2="7" y2="5.5"/>
        <line x1="223" y1="2.5" x2="223" y2="5.5"/>
        <line x1="7" y1="311.5" x2="7" y2="314.5"/>
        <line x1="223" y1="311.5" x2="223" y2="314.5"/>
      </g>
      <text x="115" y="314.8" text-anchor="middle" font-family="Inter, sans-serif" font-size="2.1" fill="#475569" letter-spacing="0.2">{slug}</text>
    </svg>
    """


def build_press_doc(pages: list[tuple[str, str]], fcss: str) -> str:
    blocks = []
    for label, html in pages:
        slug = f"MMR RISE LETTERHEAD — {label}  |  A4 TRIM: 210 &times; 297 mm  |  BLEED: 3 mm ALL SIDES"
        blocks.append(f"""
        <div class="press-page">
          <div class="bleed-mount">{html}</div>
          {a4_crop_marks_svg(slug)}
        </div>
        """)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>MMR Rise — Letterhead Print Ready (A4 + 3mm Bleed)</title>
<style>
{fcss}
{SHARED_LH_CSS}
@page {{ size: 230mm 317mm; margin: 0; }}
html, body {{ width: 230mm; margin: 0; padding: 0; background: #FFFFFF; }}
.press-page {{
  position: relative;
  width: 230mm;
  height: 317mm;
  background: #FFFFFF;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
}}
.press-page:last-child {{ page-break-after: auto; break-after: auto; }}
.bleed-mount {{
  position: absolute;
  left: 7mm;
  top: 7mm;
  width: 216mm;
  height: 303mm;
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
<body>{''.join(blocks)}</body>
</html>
"""


def build_presentation_sheet(blank_uri: str, sample_uri: str, cont_uri: str, a: dict, fcss: str) -> str:
    """Single-page Widescreen A4 Landscape Presentation Showcase of the Letterhead Suite."""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>MMR Rise — Corporate Letterhead Presentation</title>
<style>
{fcss}
* {{ box-sizing:border-box; margin:0; padding:0; -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important; }}
@page {{ size: 297mm 210mm; margin: 0; }}
html, body {{ width:297mm; height:210mm; overflow:hidden; font-family:'Inter',sans-serif; background:#F4F7FC; color:#0F1C36; }}
.page {{
  width:297mm; height:210mm; padding:8mm 10mm 7mm;
  display:flex; flex-direction:column; justify-content:space-between;
}}
.hdr {{
  background:#01133B; color:#FFFFFF; border-radius:10px; padding:9px 16px;
  display:flex; justify-content:space-between; align-items:center; position:relative; overflow:hidden;
}}
.hdr::after {{
  content:""; position:absolute; left:0; right:0; bottom:0; height:3px;
  background:linear-gradient(90deg,#026EDF 0%,#026EDF 74%,#F87707 74%,#F87707 100%);
}}
.hdr-left {{ display:flex; align-items:center; gap:13px; }}
.hdr-logo {{ height:25px; width:auto; }}
.hdr-sep {{ width:1px; height:24px; background:rgba(191,225,253,0.25); }}
.hdr h1 {{ font-family:'Plus Jakarta Sans',sans-serif; font-size:12.5pt; font-weight:800; }}
.hdr-sub {{ font-size:7pt; color:#BFE1FD; margin-top:1px; }}
.hdr-pill {{
  font-family:'Plus Jakarta Sans',sans-serif; font-size:7pt; font-weight:800;
  padding:4px 11px; border-radius:99px; background:#F87707; color:#01133B;
}}
.stage {{
  background:linear-gradient(135deg,#E7EEF9 0%,#F2F6FC 55%,#E2ECF8 100%);
  border:1px solid #D5E0F1; border-radius:14px;
  padding:14px 20px;
  display:grid; grid-template-columns:1fr 1fr 1fr; gap:18px;
  align-items:center; justify-items:center;
}}
.sheet-col {{ display:flex; flex-direction:column; align-items:center; gap:7px; }}
.sheet-cap {{
  font-family:'Plus Jakarta Sans',sans-serif; font-size:7pt; font-weight:800;
  letter-spacing:0.14em; text-transform:uppercase; color:#475872;
}}
.sheet-frame {{
  width:80mm; height:113.1mm; background:#FFFFFF; border-radius:4px; overflow:hidden;
  box-shadow:0 16px 34px -8px rgba(1,19,59,0.28), 0 3px 10px rgba(1,19,59,0.10);
  border:0.5pt solid #CBD5E1;
}}
.sheet-frame img {{ width:100%; height:100%; display:block; }}
.specs {{
  display:grid; grid-template-columns:1.35fr 1fr 1fr; gap:10px;
}}
.spec-card {{
  background:#FFFFFF; border:1px solid #D8E2F0; border-radius:10px; padding:9px 12px;
}}
.spec-card.dark {{ background:#01133B; border-color:#01133B; color:#FFFFFF; }}
.spec-card h3 {{
  font-family:'Plus Jakarta Sans',sans-serif; font-size:7.4pt; font-weight:800;
  text-transform:uppercase; letter-spacing:0.09em; color:#01133B;
  margin-bottom:5px; padding-bottom:4px; border-bottom:1px solid #EDF2FA;
}}
.spec-card.dark h3 {{ color:#F87707; border-bottom-color:rgba(191,225,253,0.18); }}
.spec-card p, .spec-card li {{ font-size:6.6pt; line-height:1.42; color:#334155; }}
.spec-card.dark p, .spec-card.dark li {{ color:#DCE8FA; }}
.spec-card ul {{ list-style:none; display:flex; flex-direction:column; gap:3px; }}
.spec-card li {{ padding-left:9px; position:relative; }}
.spec-card li::before {{ content:""; position:absolute; left:0; top:4pt; width:4px; height:4px; border-radius:1px; background:#F87707; }}
.spec-card strong {{ color:#01133B; }}
.spec-card.dark strong {{ color:#FFFFFF; }}
.ftr {{
  display:flex; justify-content:space-between; font-size:6.5pt; color:#64748B;
}}
.ftr strong {{ color:#01133B; }}
</style>
</head>
<body>
<div class="page">
  <header class="hdr">
    <div class="hdr-left">
      <img class="hdr-logo" src="{a['logo_white']}" alt="MMR Rise"/>
      <div class="hdr-sep"></div>
      <div>
        <h1>MMR Rise &mdash; Official Corporate Letterhead Suite</h1>
        <div class="hdr-sub">Harmonized with the MMR Rise Business Visiting Cards &bull; A4 Print-Ready (3 mm Bleed), Digital PDF/PNG &amp; Editable Word (.docx)</div>
      </div>
    </div>
    <span class="hdr-pill">A4 &bull; 210 &times; 297 mm</span>
  </header>

  <section class="stage">
    <div class="sheet-col">
      <div class="sheet-cap">01 &bull; Blank Official Letterhead (Page 1)</div>
      <div class="sheet-frame"><img src="{blank_uri}" alt="Blank Letterhead"/></div>
    </div>
    <div class="sheet-col">
      <div class="sheet-cap">02 &bull; Filled Executive Letter Preview</div>
      <div class="sheet-frame"><img src="{sample_uri}" alt="Sample Letter"/></div>
    </div>
    <div class="sheet-col">
      <div class="sheet-cap">03 &bull; Multi-Page Continuation Sheet (Page 2+)</div>
      <div class="sheet-frame"><img src="{cont_uri}" alt="Continuation Sheet"/></div>
    </div>
  </section>

  <section class="specs">
    <div class="spec-card">
      <h3>Brand Architecture &amp; Design System</h3>
      <ul>
        <li><strong>Unified Stationery DNA:</strong> Shares exact brand palette (Midnight Navy #01133B, Electric Azure #026EDF, Rise Orange #F87707) and typography with all 3 visiting cards in a pure-white, border-free executive layout.</li>
        <li><strong>Office-Printer Friendly Margins:</strong> Clean 15–19 mm white margins with zero edge-to-edge bars and an ultra-subtle 2.8% opacity emblem watermark &mdash; prints flawlessly on both offset presses and standard office printers.</li>
        <li><strong>Instant Digital Bridge:</strong> Crisp vector QR code in the footer links recipients straight to <strong>mmrrise.com</strong> alongside phone, email, and Dhaka location.</li>
      </ul>
    </div>
    <div class="spec-card">
      <h3>Recommended Print Production</h3>
      <ul>
        <li><strong>Paper Size:</strong> Standard A4 (210 &times; 297 mm) + 3 mm bleed.</li>
        <li><strong>Recommended Stock:</strong> 100–120 GSM Conqueror Laid, Premium Uncoated Bond, or Smooth Offset Paper (laser &amp; inkjet compatible).</li>
        <li><strong>Printing Method:</strong> 4-Color Offset CMYK (for bulk 500+ sheets) or high-res Digital Laser Press.</li>
      </ul>
    </div>
    <div class="spec-card dark">
      <h3>Included Deliverable Formats</h3>
      <ul>
        <li><strong>Print-Ready PDF:</strong> A4 + 3 mm full bleed &amp; hairline crop marks (Page 1 + Continuation Page 2).</li>
        <li><strong>Editable Word (.docx):</strong> Native Microsoft Word / Google Docs template with locked header &amp; footer &mdash; open and type immediately.</li>
        <li><strong>Digital PDF &amp; 300 DPI PNGs:</strong> Exact-trim blank sheets + filled sample letter for instant digital use.</li>
      </ul>
    </div>
  </section>

  <footer class="ftr">
    <span><strong>MMR Rise</strong> &mdash; Corporate Stationery Suite (Business Cards + Official Letterhead)</span>
    <span>Folder: docs/letterhead/ &nbsp;|&nbsp; MMRRISE.COM</span>
  </footer>
</div>
</body>
</html>
"""


def make_triad_bar_png(width=2480, height=44) -> bytes:
    """Create a crisp high-res angled kinetic triad bar PNG for the editable Word .docx header/footer."""
    im = Image.new("RGB", (width, height), (248, 119, 7))  # Rise Orange #F87707
    draw = ImageDraw.Draw(im)
    x1 = int(width * 0.65)
    x2 = int(width * 0.83)
    slant = int(height * 1.1)
    draw.polygon([(0, 0), (x2 + slant, 0), (x2, height), (0, height)], fill=(2, 110, 223))  # Electric Azure
    draw.polygon([(0, 0), (x1 + slant, 0), (x1, height), (0, height)], fill=(1, 19, 59))    # Midnight Navy
    buf = io.BytesIO()
    im.save(buf, format="PNG")
    return buf.getvalue()


def make_gradient_rule_png(width=2480, height=10) -> bytes:
    """Create a crisp horizontal Orange -> Azure -> Hairline gradient rule PNG for .docx header."""
    im = Image.new("RGB", (width, height), (220, 229, 242))
    draw = ImageDraw.Draw(im)
    for x in range(width):
        t = x / max(1, width - 1)
        if t <= 0.24:
            col = (248, 119, 7)
        elif t <= 0.42:
            u = (t - 0.24) / 0.18
            col = (
                int(248 + (2 - 248) * u),
                int(119 + (110 - 119) * u),
                int(7 + (223 - 7) * u),
            )
        else:
            u = (t - 0.42) / 0.58
            col = (
                int(2 + (220 - 2) * u),
                int(110 + (229 - 110) * u),
                int(223 + (242 - 223) * u),
            )
        draw.line([(x, 0), (x, height)], fill=col)
    buf = io.BytesIO()
    im.save(buf, format="PNG")
    return buf.getvalue()


def make_qr_png() -> bytes:
    """Generate a crisp Midnight Navy QR code PNG with light frame for .docx footer."""
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tf:
        tmp_qr = Path(tf.name)
    try:
        res = subprocess.run(
            [
                "qrencode",
                "-o", str(tmp_qr),
                "-t", "PNG",
                "-s", "10",
                "-m", "2",
                "--foreground=01133B",
                "--background=FFFFFF",
                "https://mmrrise.com",
            ],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            raise RuntimeError(res.stderr)
        qr_im = Image.open(tmp_qr).convert("RGB")
        # Add clean hairline border frame matching print footer
        pad = 12
        framed = Image.new("RGB", (qr_im.width + pad * 2, qr_im.height + pad * 2), (255, 255, 255))
        framed.paste(qr_im, (pad, pad))
        draw = ImageDraw.Draw(framed)
        draw.rectangle([0, 0, framed.width - 1, framed.height - 1], outline=(210, 222, 238), width=3)
        buf = io.BytesIO()
        framed.save(buf, format="PNG")
        return buf.getvalue()
    finally:
        if tmp_qr.exists():
            tmp_qr.unlink()


def build_editable_docx(out_path: Path) -> None:
    """
    Build a clean, standards-compliant Microsoft Word / Google Docs (.docx) A4 letterhead template
    with native First-Page Header/Footer (Primary Letterhead) AND automatic Continuation Header/Footer
    for Page 2+, plus ready-to-edit letter placeholder text!
    """
    logo_bytes = (CARD_ASSETS / "mmr-rise-logo-color.png").read_bytes()
    rule_bytes = make_gradient_rule_png(2480, 10)
    qr_bytes = make_qr_png()

    # Dimensions in EMUs (1 mm = 36000 EMU, 1 inch = 914400 EMU)
    # A4 = 210mm x 297mm -> 11906 x 16838 twips
    # Content width with 18mm (1020 twips) left/right margins = 174mm = 6264000 EMU = 9866 twips
    bar_w_emu = 6264000
    rule_h_emu = 16000    # ~0.45mm crisp divider rule
    # Logo aspect ratio: 1200 x 504 -> height 14.5mm = 522000 EMU -> width = 1242857 EMU (~34.5mm)
    logo_w_emu = 1242857
    logo_h_emu = 522000
    # Continuation logo: height 9mm = 324000 EMU -> width = 771429 EMU
    cont_logo_w_emu = 771429
    cont_logo_h_emu = 324000
    # Footer QR code: 12mm x 12mm = 432000 x 432000 EMU
    qr_emu = 432000

    def drawing_xml(rel_id: str, doc_pr_id: int, name: str, cx: int, cy: int) -> str:
        return f"""<w:drawing>
          <wp:inline distT="0" distB="0" distL="0" distR="0"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
            <wp:extent cx="{cx}" cy="{cy}"/>
            <wp:effectExtent l="0" t="0" r="0" b="0"/>
            <wp:docPr id="{doc_pr_id}" name="{name}"/>
            <wp:cNvGraphicFramePr>
              <a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/>
            </wp:cNvGraphicFramePr>
            <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
              <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
                <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
                  <pic:nvPicPr>
                    <pic:cNvPr id="{doc_pr_id}" name="{name}"/>
                    <pic:cNvPicPr/>
                  </pic:nvPicPr>
                  <pic:blipFill>
                    <a:blip r:embed="{rel_id}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/>
                    <a:stretch><a:fillRect/></a:stretch>
                  </pic:blipFill>
                  <pic:spPr>
                    <a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>
                    <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                  </pic:spPr>
                </pic:pic>
              </a:graphicData>
            </a:graphic>
          </wp:inline>
        </w:drawing>"""

    content_types = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
  <Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
  <Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>"""

    root_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"""

    doc_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/>
</Relationships>"""

    header1_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo-color.png"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/header-rule.png"/>
</Relationships>"""

    footer1_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/qr-mmrrise.png"/>
</Relationships>"""

    header2_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo-color.png"/>
</Relationships>"""

    footer2_rels = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
</Relationships>"""

    styles_xml = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:color w:val="1E293B"/>
        <w:sz w:val="21"/>
        <w:szCs w:val="21"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="140" w:line="300" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
  </w:style>
</w:styles>"""

    # Primary Page 1 Header (Full Letterhead — clean white top edge, no top color bar)
    header1_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9866" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="none"/><w:bottom w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>
        <w:insideH w:val="none"/><w:insideV w:val="none"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/>
        <w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tblGrid><w:gridCol w:w="5866"/><w:gridCol w:w="4000"/></w:tblGrid>
    <w:tr>
      <w:tc>
        <w:tcPr><w:tcW w:w="5866" w:type="dxa"/><w:vAlign w:val="bottom"/></w:tcPr>
        <w:p>
          <w:pPr><w:spacing w:before="0" w:after="70"/></w:pPr>
          <w:r>{drawing_xml("rId2", 2, "MMRRiseLogo", logo_w_emu, logo_h_emu)}</w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r><w:rPr><w:b/><w:color w:val="475872"/><w:sz w:val="13"/></w:rPr><w:t>COACHING</w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="F87707"/><w:sz w:val="13"/></w:rPr><w:t xml:space="preserve"> · </w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="475872"/><w:sz w:val="13"/></w:rPr><w:t>TRAINING</w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="F87707"/><w:sz w:val="13"/></w:rPr><w:t xml:space="preserve"> · </w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="475872"/><w:sz w:val="13"/></w:rPr><w:t>ADVISORY</w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="F87707"/><w:sz w:val="13"/></w:rPr><w:t xml:space="preserve"> · </w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="475872"/><w:sz w:val="13"/></w:rPr><w:t>SPEAKING</w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="F87707"/><w:sz w:val="13"/></w:rPr><w:t xml:space="preserve"> · </w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="475872"/><w:sz w:val="13"/></w:rPr><w:t>BUSINESS PARTNERING</w:t></w:r>
        </w:p>
      </w:tc>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="4000" w:type="dxa"/>
          <w:vAlign w:val="bottom"/>
          <w:tcBorders><w:right w:val="single" w:sz="16" w:space="0" w:color="01133B"/></w:tcBorders>
          <w:tcMar><w:right w:w="150" w:type="dxa"/></w:tcMar>
        </w:tcPr>
        <w:p><w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="24"/></w:pPr>
          <w:r><w:rPr><w:b/><w:color w:val="01133B"/><w:sz w:val="20"/></w:rPr><w:t>MMR Rise</w:t></w:r>
        </w:p>
        <w:p><w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="24"/></w:pPr>
          <w:r><w:rPr><w:color w:val="475872"/><w:sz w:val="16"/></w:rPr><w:t>Dhaka, Bangladesh</w:t></w:r>
        </w:p>
        <w:p><w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="24"/></w:pPr>
          <w:r><w:rPr><w:b/><w:color w:val="0F1C36"/><w:sz w:val="16"/></w:rPr><w:t>+880 1987 979797</w:t></w:r>
          <w:r><w:rPr><w:color w:val="475872"/><w:sz w:val="16"/></w:rPr><w:t xml:space="preserve">  |  contact@mmrrise.com</w:t></w:r>
        </w:p>
        <w:p><w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r><w:rPr><w:b/><w:color w:val="026EDF"/><w:sz w:val="16"/></w:rPr><w:t>mmrrise.com</w:t></w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl>
  <w:p>
    <w:pPr><w:spacing w:before="110" w:after="80"/></w:pPr>
    <w:r>{drawing_xml("rId3", 3, "HeaderGradientRule", bar_w_emu, rule_h_emu)}</w:r>
  </w:p>
</w:hdr>"""

    # Primary Page 1 Footer (Motto + Contacts + Crisp QR Code + Bottom Triad Bar)
    footer1_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9866" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="6" w:space="0" w:color="DCE5F2"/>
        <w:bottom w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>
        <w:insideH w:val="none"/><w:insideV w:val="none"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="100" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/>
        <w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tblGrid><w:gridCol w:w="8966"/><w:gridCol w:w="900"/></w:tblGrid>
    <w:tr>
      <w:tc>
        <w:tcPr><w:tcW w:w="8966" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p>
          <w:pPr><w:spacing w:before="0" w:after="45"/></w:pPr>
          <w:r><w:rPr><w:b/><w:color w:val="01133B"/><w:sz w:val="17"/></w:rPr><w:t xml:space="preserve">Rise as a leader. </w:t></w:r>
          <w:r><w:rPr><w:b/><w:color w:val="D7601A"/><w:sz w:val="17"/></w:rPr><w:t>Rise as an organization.</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r><w:rPr><w:color w:val="475872"/><w:sz w:val="15"/></w:rPr><w:t>+880 1987 979797   ·   contact@mmrrise.com   ·   mmrrise.com   ·   Dhaka, Bangladesh</w:t></w:r>
        </w:p>
      </w:tc>
      <w:tc>
        <w:tcPr><w:tcW w:w="900" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p>
          <w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r>{drawing_xml("rId2", 4, "MMRRiseQR", qr_emu, qr_emu)}</w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl>
</w:ftr>"""

    # Automatic Page 2+ Continuation Header (clean white top edge, no top color bar)
    header2_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9866" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>
        <w:insideH w:val="none"/><w:insideV w:val="none"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="DCE5F2"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="0" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/>
        <w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tblGrid><w:gridCol w:w="3200"/><w:gridCol w:w="6666"/></w:tblGrid>
    <w:tr>
      <w:tc>
        <w:tcPr><w:tcW w:w="3200" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r>{drawing_xml("rId2", 7, "ContLogo", cont_logo_w_emu, cont_logo_h_emu)}</w:r>
        </w:p>
      </w:tc>
      <w:tc>
        <w:tcPr><w:tcW w:w="6666" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p><w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r><w:rPr><w:b/><w:color w:val="64748B"/><w:sz w:val="14"/></w:rPr><w:t>MMR RISE  •  OFFICIAL CORRESPONDENCE  •  CONTINUATION SHEET</w:t></w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl>
  <w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>
</w:hdr>"""

    # Automatic Page 2+ Continuation Footer
    footer2_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9866" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="6" w:space="0" w:color="DCE5F2"/>
        <w:bottom w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>
        <w:insideH w:val="none"/><w:insideV w:val="none"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="90" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/>
        <w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tblGrid><w:gridCol w:w="5866"/><w:gridCol w:w="4000"/></w:tblGrid>
    <w:tr>
      <w:tc><w:tcPr><w:tcW w:w="5866" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r><w:rPr><w:color w:val="475872"/><w:sz w:val="15"/></w:rPr><w:t>+880 1987 979797   ·   contact@mmrrise.com   ·   mmrrise.com</w:t></w:r>
        </w:p>
      </w:tc>
      <w:tc><w:tcPr><w:tcW w:w="4000" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>
        <w:p><w:pPr><w:jc w:val="right"/><w:spacing w:before="0" w:after="0"/></w:pPr>
          <w:r><w:rPr><w:b/><w:color w:val="64748B"/><w:sz w:val="13"/></w:rPr><w:t>RISE AS A LEADER. RISE AS AN ORGANIZATION.</w:t></w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl>
</w:ftr>"""

    def para(text: str, bold=False, color="1E293B", sz=21, after=140, before=0) -> str:
        b_tag = "<w:b/>" if bold else ""
        return (
            f'<w:p><w:pPr><w:spacing w:before="{before}" w:after="{after}" w:line="300" w:lineRule="auto"/></w:pPr>'
            f'<w:r><w:rPr>{b_tag}<w:color w:val="{color}"/><w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/></w:rPr>'
            f'<w:t xml:space="preserve">{text}</w:t></w:r></w:p>'
        )

    document_xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="9866" w:type="dxa"/>
        <w:tblBorders>
          <w:top w:val="none"/><w:bottom w:val="none"/><w:left w:val="none"/><w:right w:val="none"/>
          <w:insideH w:val="none"/><w:insideV w:val="none"/>
        </w:tblBorders>
        <w:tblCellMar>
          <w:top w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/>
          <w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/>
        </w:tblCellMar>
      </w:tblPr>
      <w:tblGrid><w:gridCol w:w="4933"/><w:gridCol w:w="4933"/></w:tblGrid>
      <w:tr>
        <w:tc><w:tcPr><w:tcW w:w="4933" w:type="dxa"/></w:tcPr>
          <w:p><w:pPr><w:spacing w:after="160"/></w:pPr>
            <w:r><w:rPr><w:b/><w:color w:val="01133B"/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">Ref: </w:t></w:r>
            <w:r><w:rPr><w:color w:val="334155"/><w:sz w:val="19"/></w:rPr><w:t>MMR/2026/001</w:t></w:r>
          </w:p>
        </w:tc>
        <w:tc><w:tcPr><w:tcW w:w="4933" w:type="dxa"/></w:tcPr>
          <w:p><w:pPr><w:jc w:val="right"/><w:spacing w:after="160"/></w:pPr>
            <w:r><w:rPr><w:b/><w:color w:val="01133B"/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">Date: </w:t></w:r>
            <w:r><w:rPr><w:color w:val="334155"/><w:sz w:val="19"/></w:rPr><w:t>December 28, 2026</w:t></w:r>
          </w:p>
        </w:tc>
      </w:tr>
    </w:tbl>

    {para("To,", bold=True, color="01133B", sz=20, after=40, before=80)}
    {para("[Recipient Name &amp; Title]", color="334155", sz=20, after=40)}
    {para("[Organization Name]", color="334155", sz=20, after=40)}
    {para("[City / Address]", color="334155", sz=20, after=220)}

    <w:p>
      <w:pPr>
        <w:shd w:val="clear" w:color="auto" w:fill="F6F9FD"/>
        <w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="F87707"/></w:pBdr>
        <w:spacing w:before="60" w:after="220" w:line="300" w:lineRule="auto"/>
        <w:ind w:left="120"/>
      </w:pPr>
      <w:r><w:rPr><w:b/><w:color w:val="01133B"/><w:sz w:val="21"/></w:rPr><w:t>Subject: [Enter Official Letter Subject Here]</w:t></w:r>
    </w:p>

    {para("Dear [Recipient Name],", color="1E293B", sz=21, after=160)}
    {para("Type your official correspondence, proposal, agreement, or announcement here. The MMR Rise primary header and footer appear on Page 1, and Page 2+ automatically switches to the slim Continuation Sheet layout.", color="1E293B", sz=21, after=160)}
    {para("You may replace this placeholder text with your own paragraphs, bullet lists, or tables. Simply save a copy or export directly to PDF from Microsoft Word or Google Docs.", color="1E293B", sz=21, after=320)}

    {para("Warm regards,", color="334155", sz=21, after=440)}
    <w:p>
      <w:pPr>
        <w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="94A3B8"/></w:pBdr>
        <w:ind w:right="6800"/>
        <w:spacing w:before="0" w:after="100"/>
      </w:pPr>
    </w:p>
    <w:p>
      <w:pPr><w:spacing w:before="0" w:after="30"/></w:pPr>
      <w:r><w:rPr><w:b/><w:color w:val="01133B"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">M Mukhlesur Rahman, </w:t></w:r>
      <w:r><w:rPr><w:b/><w:color w:val="026EDF"/><w:sz w:val="22"/></w:rPr><w:t>PCC</w:t></w:r>
    </w:p>
    {para("Founder, MMR Rise", bold=True, color="D7601A", sz=19, after=30)}
    {para("B.Sc. EEE (BUET) · MBA (IBA, DU) · PMP · PgMP · PfMP · DTM  |  mmr@mmrrise.com", color="64748B", sz=16, after=0)}

    <w:sectPr>
      <w:titlePg/>
      <w:headerReference w:type="first" r:id="rId2"/>
      <w:footerReference w:type="first" r:id="rId3"/>
      <w:headerReference w:type="default" r:id="rId4"/>
      <w:footerReference w:type="default" r:id="rId5"/>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1950" w:right="1020" w:bottom="1600" w:left="1020" w:header="680" w:footer="560" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>"""

    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types)
        zf.writestr("_rels/.rels", root_rels)
        zf.writestr("word/_rels/document.xml.rels", doc_rels)
        zf.writestr("word/_rels/header1.xml.rels", header1_rels)
        zf.writestr("word/_rels/footer1.xml.rels", footer1_rels)
        zf.writestr("word/_rels/header2.xml.rels", header2_rels)
        zf.writestr("word/_rels/footer2.xml.rels", footer2_rels)
        zf.writestr("word/styles.xml", styles_xml)
        zf.writestr("word/header1.xml", header1_xml)
        zf.writestr("word/footer1.xml", footer1_xml)
        zf.writestr("word/header2.xml", header2_xml)
        zf.writestr("word/footer2.xml", footer2_xml)
        zf.writestr("word/document.xml", document_xml)
        zf.writestr("word/media/logo-color.png", logo_bytes)
        zf.writestr("word/media/header-rule.png", rule_bytes)
        zf.writestr("word/media/qr-mmrrise.png", qr_bytes)


def chrome_pdf(html_path: Path, pdf_path: Path) -> None:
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
        raise RuntimeError(res.stderr)


def pdf_to_pngs(pdf_path: Path, prefix: Path, dpi: int = 300) -> list[Path]:
    res = subprocess.run(["pdftoppm", "-png", "-r", str(dpi), str(pdf_path), str(prefix)], capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(res.stderr)
    return sorted(prefix.parent.glob(f"{prefix.name}-*.png"))


def main():
    for d in (PRINT_DIR, DIGITAL_DIR, EDITABLE_DIR, SOURCE_DIR):
        d.mkdir(parents=True, exist_ok=True)

    fcss = font_css()
    a = load_assets()

    blank_p1 = letterhead_page1_html(a, "")
    blank_p2 = letterhead_continuation_html(a, "")
    sample_p1 = letterhead_page1_html(a, SAMPLE_LETTER_BODY)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)

        # 1. Editable HTML Source & Exact-Trim Digital PDF (Blank Page 1 + Continuation Page 2)
        blank_html = build_trim_doc("MMR Rise — Corporate Letterhead (A4 Blank)", [blank_p1, blank_p2], fcss)
        src_blank = SOURCE_DIR / "letterhead-blank.html"
        src_blank.write_text(blank_html, encoding="utf-8")
        trim_pdf = DIGITAL_DIR / "MMR-Rise-Letterhead-Blank-A4.pdf"
        chrome_pdf(src_blank, trim_pdf)

        # 2. High-Res 300 DPI PNGs of Blank Page 1 & Continuation Page 2
        blank_pngs = pdf_to_pngs(trim_pdf, tmp / "blank", dpi=300)
        p1_png = DIGITAL_DIR / "MMR-Rise-Letterhead-Blank-Page1.png"
        p2_png = DIGITAL_DIR / "MMR-Rise-Letterhead-Continuation-Page2.png"
        p1_png.write_bytes(blank_pngs[0].read_bytes())
        p2_png.write_bytes(blank_pngs[1].read_bytes())

        # 3. Sample Filled Executive Letter PDF + Preview PNG
        sample_html = build_trim_doc("MMR Rise — Official Letterhead Sample", [sample_p1], fcss)
        src_sample = SOURCE_DIR / "letterhead-sample.html"
        src_sample.write_text(sample_html, encoding="utf-8")
        sample_pdf = DIGITAL_DIR / "MMR-Rise-Letterhead-Sample-Letter.pdf"
        chrome_pdf(src_sample, sample_pdf)
        sample_pngs = pdf_to_pngs(sample_pdf, tmp / "sample", dpi=300)
        sample_png = DIGITAL_DIR / "MMR-Rise-Letterhead-Sample-Letter.png"
        sample_png.write_bytes(sample_pngs[0].read_bytes())

        # 4. Press-Ready PDF with 3mm Bleed & Hairline Crop Marks (Page 1 + Continuation Page 2)
        press_html = build_press_doc([("PRIMARY PAGE 1", blank_p1), ("CONTINUATION PAGE 2", blank_p2)], fcss)
        press_html_path = tmp / "press.html"
        press_html_path.write_text(press_html, encoding="utf-8")
        press_pdf = PRINT_DIR / "MMR-Rise-Letterhead-PrintReady-A4-3mmBleed.pdf"
        chrome_pdf(press_html_path, press_pdf)

        # 5. Native Editable Microsoft Word / Google Docs (.docx) Letterhead Template
        docx_path = EDITABLE_DIR / "MMR-Rise-Letterhead-Editable.docx"
        build_editable_docx(docx_path)

        # 6. Client Presentation Showcase PDF (Top-level in docs/)
        # Use 180 DPI thumbnails inside presentation so file stays super crisp & fast
        p1_thumb = pdf_to_pngs(trim_pdf, tmp / "th_blank", dpi=180)
        sp_thumb = pdf_to_pngs(sample_pdf, tmp / "th_sample", dpi=180)
        pres_html = build_presentation_sheet(
            b64(p1_thumb[0], "image/png"),
            b64(sp_thumb[0], "image/png"),
            b64(p1_thumb[1], "image/png"),
            a,
            fcss,
        )
        pres_path = tmp / "presentation.html"
        pres_path.write_text(pres_html, encoding="utf-8")
        out_pres = DOCS_DIR / "MMR-Rise-Letterhead-Presentation.pdf"
        chrome_pdf(pres_path, out_pres)

    print("ALL LETTERHEAD DELIVERABLES GENERATED SUCCESSFULLY!")


if __name__ == "__main__":
    main()
