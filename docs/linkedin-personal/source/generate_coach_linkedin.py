#!/usr/bin/env python3
"""
M Mukhlesur Rahman, PCC (linkedin.com/in/coachmmr)
Personal LinkedIn Profile Banners (3168x792 @2x = 1584x396) & Optimization Guide PDF Generator

Generates in /home/sojib/mmr/mmr-rise/docs/linkedin-personal/:
  1. Coach-MMR-LinkedIn-Banner-Navy.png      (3168 x 792 px — Signature Executive Navy + MMR Rise)
  2. Coach-MMR-LinkedIn-Banner-Light.png     (3168 x 792 px — Minimalist Crisp White + MMR Rise)
  3. Coach-MMR-LinkedIn-Banner-Charcoal.png  (3168 x 792 px — Modern Boardroom Slate-Charcoal + MMR Rise)
  4. Coach-MMR-LinkedIn-Personal-Profile-Guide.pdf (3-Page Executive Copy-Paste Guide & Audit)

Design discipline:
  - Restrained C-suite palette (Deep Navy #0A1931, Crisp White, Muted Slate, subtle Gold #D98A1C hairline).
  - Left 720px (of 3168px) kept completely clear for LinkedIn's circular personal profile photo
    on both Desktop and Mobile viewports.
"""

import base64
import subprocess
import tempfile
from pathlib import Path

BASE_DIR = Path("/home/sojib/mmr/mmr-rise/docs/linkedin-personal")
ASSETS_DIR = Path("/home/sojib/mmr/mmr-rise/docs/business-cards/source/assets")
FONTS_DIR = ASSETS_DIR / "fonts"
CHROME_BIN = "/usr/bin/google-chrome"


def b64_file(path: Path, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('ascii')}"


def build_font_css() -> str:
    specs = [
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
        f"@font-face {{ font-family: '{fam}'; font-style: normal; font-weight: {wt}; "
        f"font-display: block; src: url('{b64_file(FONTS_DIR / fn, 'font/woff2')}') format('woff2'); }}"
        for fam, wt, fn in specs
    )


def render_png(html: str, out_path: Path, width: int, height: int) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as tf:
        tf.write(html)
        tmp_html = Path(tf.name)
    try:
        subprocess.run(
            [
                CHROME_BIN,
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--hide-scrollbars",
                f"--window-size={width},{height}",
                "--force-device-scale-factor=1",
                f"--screenshot={out_path}",
                tmp_html.as_uri(),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        tmp_html.unlink(missing_ok=True)


def render_pdf(html: str, out_pdf: Path) -> None:
    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as tf:
        tf.write(html)
        tmp_html = Path(tf.name)
    try:
        subprocess.run(
            [
                CHROME_BIN,
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--no-pdf-header-footer",
                f"--print-to-pdf={out_pdf}",
                tmp_html.as_uri(),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        tmp_html.unlink(missing_ok=True)


def make_personal_banner_html(font_css: str, logo_uri: str, icon_uri: str, theme: str) -> str:
    if theme == "navy":
        bg = "linear-gradient(118deg, #071326 0%, #0A1931 55%, #11294D 100%)"
        grid_col = "rgba(255, 255, 255, 0.032)"
        top_bar = "#D98A1C"
        eyebrow_col = "#94A3B8"
        title_col = "#FFFFFF"
        sub_col = "#CBD5E1"
        cred_col = "#E2E8F0"
        pill_bg = "rgba(255, 255, 255, 0.055)"
        pill_border = "rgba(255, 255, 255, 0.14)"
        brand_lbl_col = "#94A3B8"
        divider_col = "rgba(255, 255, 255, 0.18)"
        wm_opacity = "0.05"
        domain_col = "#E5A035"
    elif theme == "charcoal":
        bg = "linear-gradient(118deg, #111827 0%, #182030 58%, #1F2937 100%)"
        grid_col = "rgba(255, 255, 255, 0.028)"
        top_bar = "#C98A2E"
        eyebrow_col = "#9CA3AF"
        title_col = "#F9FAFB"
        sub_col = "#D1D5DB"
        cred_col = "#E5E7EB"
        pill_bg = "rgba(255, 255, 255, 0.05)"
        pill_border = "rgba(255, 255, 255, 0.13)"
        brand_lbl_col = "#9CA3AF"
        divider_col = "rgba(255, 255, 255, 0.16)"
        wm_opacity = "0.045"
        domain_col = "#E5A035"
    else:  # light
        bg = "linear-gradient(118deg, #F8FAFC 0%, #FFFFFF 54%, #F1F5F9 100%)"
        grid_col = "rgba(10, 25, 49, 0.03)"
        top_bar = "#0A1931"
        eyebrow_col = "#64748B"
        title_col = "#0A1931"
        sub_col = "#334155"
        cred_col = "#1E293B"
        pill_bg = "#FFFFFF"
        pill_border = "#CBD5E1"
        brand_lbl_col = "#64748B"
        divider_col = "rgba(10, 25, 49, 0.15)"
        wm_opacity = "0.04"
        domain_col = "#B86E08"

    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
{font_css}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 3168px; height: 792px; overflow: hidden;
  background: {bg};
  font-family: 'Inter', sans-serif;
  position: relative;
}}
.grid-bg {{
  position: absolute; inset: 0;
  background-image:
    linear-gradient(to right, {grid_col} 1px, transparent 1px),
    linear-gradient(to bottom, {grid_col} 1px, transparent 1px);
  background-size: 88px 88px;
}}
.top-accent {{
  position: absolute; top: 0; left: 0; right: 0; height: 8px;
  background: {top_bar};
}}
.watermark {{
  position: absolute; right: 76px; bottom: -28px;
  width: 470px; height: auto; opacity: {wm_opacity};
  pointer-events: none;
}}
/* Subtle MMR Rise Founder Signature — Top Right */
.founder-mark {{
  position: absolute;
  top: 64px; right: 112px; z-index: 3;
  display: flex; align-items: center; gap: 22px;
  padding: 16px 28px;
  background: {pill_bg};
  border: 1px solid {pill_border};
  border-radius: 16px;
}}
.founder-mark-txt {{
  text-align: right;
  font-family: 'Plus Jakarta Sans', sans-serif;
}}
.founder-mark-txt .role {{
  font-size: 16px; font-weight: 700; letter-spacing: 2.6px;
  text-transform: uppercase; color: {brand_lbl_col};
}}
.founder-mark-txt .url {{
  font-size: 20px; font-weight: 700; color: {domain_col}; margin-top: 3px;
}}
.founder-mark .vsep {{
  width: 1.5px; height: 48px; background: {divider_col};
}}
.founder-mark img {{
  height: 54px; width: auto; display: block;
}}

/* Main Executive Content — Left 820px kept completely clear for circular personal headshot */
.content {{
  position: relative; z-index: 2;
  height: 100%;
  padding: 104px 120px 84px 860px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}}
.eyebrow-row {{
  display: flex; align-items: center; gap: 22px;
  margin-bottom: 24px;
}}
.gold-tick {{
  width: 58px; height: 4px; border-radius: 2px; background: #D98A1C; flex-shrink: 0;
}}
.eyebrow {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 22px; font-weight: 700; letter-spacing: 3.6px;
  text-transform: uppercase; color: {eyebrow_col};
}}
.headline {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 76px; font-weight: 800; letter-spacing: -1.4px;
  color: {title_col}; line-height: 1.08;
  margin-bottom: 22px;
}}
.sub-tagline {{
  font-size: 28px; font-weight: 500; color: {sub_col};
  margin-bottom: 34px; letter-spacing: -0.2px;
}}
.creds-row {{
  display: flex; align-items: center; flex-wrap: wrap; gap: 22px;
  padding-top: 26px;
  border-top: 1.5px solid {divider_col};
  max-width: 1860px;
}}
.cred-item {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 22px; font-weight: 600; color: {cred_col};
  letter-spacing: 0.2px;
}}
.cred-sep {{
  width: 6px; height: 6px; border-radius: 50%; background: #D98A1C; opacity: 0.85;
}}
.cred-cta {{
  margin-left: auto;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 22px; font-weight: 700; color: {domain_col};
}}
</style></head>
<body>
  <div class="grid-bg"></div>
  <div class="top-accent"></div>
  <img class="watermark" src="{icon_uri}" alt="" />

  <div class="founder-mark">
    <div class="founder-mark-txt">
      <div class="role">Founder &amp; Coach</div>
      <div class="url">mmrrise.com</div>
    </div>
    <div class="vsep"></div>
    <img src="{logo_uri}" alt="MMR Rise" />
  </div>

  <div class="content">
    <div class="eyebrow-row">
      <div class="gold-tick"></div>
      <div class="eyebrow">Executive Coach &bull; Board &amp; CXO Advisor &bull; Corporate Trainer</div>
    </div>
    <div class="headline">Leadership Is a Practice.</div>
    <div class="sub-tagline">Helping CXOs, boards &amp; organizations turn vision into disciplined execution.</div>
    <div class="creds-row">
      <span class="cred-item">ICF-PCC</span><span class="cred-sep"></span>
      <span class="cred-item">PMP&reg; &middot; PgMP&reg; &middot; PfMP&reg;</span><span class="cred-sep"></span>
      <span class="cred-item">DTM</span><span class="cred-sep"></span>
      <span class="cred-item">INSEAD &middot; Cornell SELP</span>
    </div>
  </div>
</body></html>"""


def make_guide_pdf_html(
    font_css: str,
    logo_white: str,
    banner_navy_uri: str,
    banner_light_uri: str,
    banner_charcoal_uri: str,
) -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>M Mukhlesur Rahman, PCC — Personal LinkedIn Optimization Guide</title>
<style>
{font_css}
@page {{
  size: A4;
  margin: 12mm 14mm;
}}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{
  font-family: 'Inter', -apple-system, sans-serif;
  color: #0F172A;
  font-size: 9.2pt;
  line-height: 1.46;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}}
.page {{
  min-height: 271mm;
  display: flex;
  flex-direction: column;
  page-break-after: always;
}}
.page:last-child {{ page-break-after: auto; }}
.page-body {{ flex: 1; }}
.hero {{
  background: linear-gradient(125deg, #071326 0%, #0A1931 58%, #11294D 100%);
  color: #FFFFFF;
  padding: 16px 20px;
  border-radius: 10px;
  border-bottom: 3px solid #D98A1C;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 14px;
}}
.hero h1 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 15.5pt;
  font-weight: 800;
  letter-spacing: -0.3px;
  margin-bottom: 3px;
}}
.hero p {{
  font-size: 8.6pt;
  color: #CBD5E1;
}}
.hero-logo {{ height: 34px; width: auto; }}

.section {{ margin-bottom: 13px; page-break-inside: avoid; }}
.sec-title {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 10.5pt;
  font-weight: 800;
  color: #0A1931;
  border-left: 3.5px solid #D98A1C;
  padding: 3px 9px;
  background: #F8FAFC;
  margin-bottom: 7px;
  border-radius: 0 5px 5px 0;
}}
.note {{ font-size: 8.3pt; color: #64748B; margin-bottom: 5px; }}
.copy-box {{
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-radius: 8px;
  padding: 10px 13px;
  font-size: 9pt;
  color: #1E293B;
  white-space: pre-wrap;
  line-height: 1.5;
}}
.opt-label {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 8.2pt;
  font-weight: 700;
  color: #0A1931;
  margin: 7px 0 3px;
}}
.opt-label .tag {{
  background: #FEF3C7; color: #92400E; padding: 1px 6px; border-radius: 4px;
  font-size: 7.3pt; margin-left: 5px; text-transform: uppercase;
}}
.mockup {{
  border: 1px solid #CBD5E1;
  border-radius: 10px;
  overflow: hidden;
  background: #FFFFFF;
  margin-bottom: 8px;
}}
.mockup-top {{ position: relative; }}
.mockup-top img.bnr {{ width: 100%; height: auto; display: block; }}
.avatar-mock {{
  position: absolute;
  left: 22px;
  bottom: -30px;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  border: 3px solid #FFFFFF;
  background: linear-gradient(145deg, #1E293B, #0A1931);
  color: #FFFFFF;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13pt; font-weight: 800; letter-spacing: 0.5px;
  box-shadow: 0 4px 10px rgba(10,25,49,0.22);
}}
.mockup-body {{ padding: 34px 22px 11px; }}
.mockup-name {{ font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11.5pt; font-weight: 800; color: #0A1931; }}
.mockup-hl {{ font-size: 8.4pt; color: #334155; margin-top: 2px; }}
.mockup-link {{ font-size: 8.1pt; color: #0A66C2; font-weight: 600; margin-top: 4px; }}

.alt-two {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
.alt-card {{ border: 1px solid #E2E8F0; border-radius: 8px; padding: 6px; background: #FFFFFF; }}
.alt-card img {{ width: 100%; height: auto; display: block; border-radius: 4px; }}
.alt-lbl {{ font-size: 7.4pt; color: #64748B; margin-top: 4px; text-align: center; }}

table.tbl {{ width: 100%; border-collapse: collapse; font-size: 8.6pt; }}
table.tbl th {{ background: #0A1931; color: #FFFFFF; text-align: left; padding: 6px 8px; font-size: 8pt; }}
table.tbl td {{ padding: 5.5px 8px; border: 1px solid #E2E8F0; vertical-align: top; }}
table.tbl tr:nth-child(even) td {{ background: #F8FAFC; }}
.pill-red {{ display: inline-block; font-size: 7.2pt; font-weight: 700; padding: 1px 6px; border-radius: 4px; background: #FEE2E2; color: #991B1B; }}
.pill-amb {{ display: inline-block; font-size: 7.2pt; font-weight: 700; padding: 1px 6px; border-radius: 4px; background: #FEF3C7; color: #92400E; }}
.pill-grn {{ display: inline-block; font-size: 7.2pt; font-weight: 700; padding: 1px 6px; border-radius: 4px; background: #DCFCE7; color: #166534; }}
code {{ background: #EEF2FF; color: #3730A3; padding: 1px 4px; border-radius: 3px; font-size: 8.2pt; font-family: ui-monospace, monospace; }}
.page-break {{ page-break-before: always; }}
.footer {{
  margin-top: 10px; padding-top: 7px; border-top: 1px solid #E2E8F0;
  font-size: 7.8pt; color: #64748B; display: flex; justify-content: space-between;
}}
</style>
</head>
<body>

  <!-- PAGE 1: VISUAL BANNERS + HEADLINE OPTIONS -->
  <div class="page">
    <div class="page-body">
      <div class="hero">
        <div>
          <h1>M Mukhlesur Rahman, PCC &mdash; Personal LinkedIn Profile Guide</h1>
          <p>Executive Personal Branding Aligned with MMR Rise &bull; Live Audit (linkedin.com/in/coachmmr) &amp; Copy-Paste Playbook</p>
        </div>
        <img class="hero-logo" src="{logo_white}" alt="MMR Rise" />
      </div>

      <div class="section">
        <div class="sec-title">1. Personal Profile Banner Designs (3168 &times; 792 px &bull; Zero Excessive Color)</div>
        <div class="note">Exact LinkedIn Personal Cover ratio (1584&times;396 @2x). Left 26% is kept completely clear so the circular headshot never overlaps text on desktop or mobile, while subtly anchoring <strong>Founder &amp; Coach &mdash; MMR Rise</strong> top-right.</div>

        <div class="mockup">
          <div class="mockup-top">
            <img class="bnr" src="{banner_navy_uri}" alt="Recommended Navy Banner" />
            <div class="avatar-mock">MMR</div>
          </div>
          <div class="mockup-body">
            <div class="mockup-name">M Mukhlesur Rahman, PCC</div>
            <div class="mockup-hl">Founder &amp; Executive Coach (ICF-PCC) at MMR Rise | Corporate Trainer | PMP&reg; &middot; PgMP&reg; &middot; PfMP&reg; &middot; DTM | Board &amp; CXO Advisor | INSEAD &middot; Cornell SELP</div>
            <div class="mockup-link">Book a 20-Min Session &rarr; mmrrise.com/booking &nbsp;&bull;&nbsp; Dhaka, Bangladesh</div>
          </div>
        </div>

        <div class="alt-two">
          <div class="alt-card">
            <img src="{banner_light_uri}" alt="Minimalist Light Banner" />
            <div class="alt-lbl"><strong>Option B (Light):</strong> Coach-MMR-LinkedIn-Banner-Light.png</div>
          </div>
          <div class="alt-card">
            <img src="{banner_charcoal_uri}" alt="Boardroom Charcoal Banner" />
            <div class="alt-lbl"><strong>Option C (Charcoal):</strong> Coach-MMR-LinkedIn-Banner-Charcoal.png</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="sec-title">2. Headline Options (Copy-Paste &bull; Clean Formatting, Under 220 Characters)</div>
        <div class="note">Fixes the current <code>I</code> vs <code>|</code> typo and trailing <code>I</code>, elevates MMR Rise to position #1, and highlights verified credentials.</div>

        <div class="opt-label">Option A &mdash; Balanced Founder + Authority <span class="tag">Recommended</span></div>
        <div class="copy-box">Founder &amp; Executive Coach (ICF-PCC) at MMR Rise | Corporate Trainer | PMP&reg; &middot; PgMP&reg; &middot; PfMP&reg; &middot; DTM | Board &amp; CXO Advisor | Partner, Enablers Nest | INSEAD &middot; Cornell SELP</div>

        <div class="opt-label">Option B &mdash; Client-Outcome Focused (Best for Lead Generation)</div>
        <div class="copy-box">Founder, MMR Rise | Executive Coach (ICF-PCC) Helping CXOs &amp; Organizations Turn Strategy into Execution | Trainer &amp; Board Advisor | PMP&reg; &middot; PgMP&reg; &middot; PfMP&reg;</div>

        <div class="opt-label">Option C &mdash; Concise Boardroom / CEO Track</div>
        <div class="copy-box">Founder &amp; Coach, MMR Rise | ICF-PCC Executive Coach | Board &amp; CXO Advisor | 20+ Yrs Telecom &amp; Corporate Leadership | INSEAD &middot; Cornell SELP</div>
      </div>
    </div>
    <div class="footer">
      <span>M Mukhlesur Rahman, PCC &bull; Personal Profile &amp; MMR Rise Brand Alignment</span>
      <span>Page 1 of 4</span>
    </div>
  </div>

  <!-- PAGE 2: LIVE AUDIT + PREMIUM LINKS + SERVICES -->
  <div class="page">
    <div class="page-body">
      <div class="section">
        <div class="sec-title">3. Live Audit Findings from linkedin.com/in/coachmmr (6 Gaps to Fix)</div>
        <table class="tbl">
          <thead>
            <tr><th style="width:19%;">Profile Section</th><th style="width:12%;">Priority</th><th style="width:34%;">What Is Currently Wrong / Outdated</th><th>Recommended Executive Fix</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Cover Banner</strong></td>
              <td><span class="pill-red">High</span></td>
              <td>TEDx stage photo shows <em>"Deputy Director, Banglalink Digital"</em> (ended Oct 2026); cuts off TEDx logo; zero MMR Rise identity.</td>
              <td>Upload <code>Coach-MMR-LinkedIn-Banner-Navy.png</code> (or Light/Charcoal) to reflect MMR Rise &amp; verified credentials cleanly.</td>
            </tr>
            <tr>
              <td><strong>Headline</strong></td>
              <td><span class="pill-red">High</span></td>
              <td>Mixes <code>|</code> and capital <code>I</code> separators, has a double space, ends with stray trailing <code>I</code>, and buries MMR Rise at the end.</td>
              <td>Lead with <strong>Founder &amp; Executive Coach (ICF-PCC) at MMR Rise</strong> + clean <code>|</code> separators + PMP/PgMP/PfMP &amp; Corporate Trainer.</td>
            </tr>
            <tr>
              <td><strong>Website &amp; Contact Info</strong></td>
              <td><span class="pill-red">High</span></td>
              <td><code>mmrrise.com</code> is missing! Company website links only to Enablers Nest &amp; LinkedIn company URL.</td>
              <td>Add <code>https://mmrrise.com</code> in Contact Info and enable LinkedIn Premium top custom link to <code>https://mmrrise.com/booking</code>.</td>
            </tr>
            <tr>
              <td><strong>Email Consistency</strong></td>
              <td><span class="pill-amb">Medium</span></td>
              <td>Contact Info lists <code>mmr@mmrrise.com</code>, while About, Services &amp; Experience all say <code>contact@mmrrise.com</code>.</td>
              <td>Unify all sections to <code>mmr@mmrrise.com</code> (verified active Zoho inbox) + <code>https://mmrrise.com/booking</code>.</td>
            </tr>
            <tr>
              <td><strong>Featured Section</strong></td>
              <td><span class="pill-amb">Medium</span></td>
              <td>Card 1 points to external Calendly instead of MMR Rise's own booking portal; no Featured card for <code>mmrrise.com</code>.</td>
              <td>Point Card 1 to <code>https://mmrrise.com/booking</code> and add Card 2 for <code>https://mmrrise.com</code> (keeping ICF-PCC &amp; CEO recommendations).</td>
            </tr>
            <tr>
              <td><strong>Profile Photo</strong></td>
              <td><span class="pill-grn">Strong</span></td>
              <td>Current portrait (sage/mint blazer) is warm, clear, and approachable &mdash; keep as-is!</td>
              <td>Optional future refresh: studio portrait in navy blazer/white shirt for even tighter visual match with MMR Rise.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="sec-title">4. Premium Custom Link &amp; Contact Info Setup</div>
        <table class="tbl">
          <thead><tr><th style="width:28%;">LinkedIn Setting</th><th>Exact Value to Enter</th></tr></thead>
          <tbody>
            <tr><td><strong>Top Intro &rarr; Custom Link (Premium)</strong></td><td>Link text: <code>Book a 20-Min Session (MMR Rise)</code> &nbsp;|&nbsp; URL: <code>https://mmrrise.com/booking</code></td></tr>
            <tr><td><strong>Contact Info &rarr; Website 1</strong></td><td>URL: <code>https://mmrrise.com</code> &nbsp;|&nbsp; Type: <code>Company</code></td></tr>
            <tr><td><strong>Contact Info &rarr; Website 2</strong></td><td>URL: <code>https://www.enablersnest.com</code> &nbsp;|&nbsp; Type: <code>Company</code></td></tr>
            <tr><td><strong>Contact Info &rarr; Email</strong></td><td><code>mmr@mmrrise.com</code> (synced with active Zoho Mail)</td></tr>
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="sec-title">5. Upgraded "Services" Description</div>
        <div class="note">Keep all 9 existing service tags (Executive Coaching, Management Consulting, Corporate Training, Project Management, Strategic Planning, Business Consulting, Public Speaking, Telecommunications, Public Relations) and update the overview text:</div>
        <div class="copy-box">Founder of MMR Rise &amp; ICF-PCC Executive Coach with 20+ years of corporate and telecom leadership (NEC, Banglalink). Offering executive coaching, corporate leadership &amp; PMP/PgMP/PfMP training, organizational consulting, and keynote speaking for leaders and enterprises (remote globally or in-person in Dhaka).

Book a 20-minute consultation at https://mmrrise.com/booking or email mmr@mmrrise.com</div>
      </div>
    </div>
    <div class="footer">
      <span>M Mukhlesur Rahman, PCC &bull; Personal Profile &amp; MMR Rise Brand Alignment</span>
      <span>Page 2 of 4</span>
    </div>
  </div>

  <!-- PAGE 3: FULL UPGRADED ABOUT SECTION -->
  <div class="page">
    <div class="page-body">
      <div class="section">
        <div class="sec-title">6. Upgraded "About" Section (Preserves Authentic Voice + Integrates MMR Rise)</div>
        <div class="note">Built directly from his verified career (ZTE, Huawei, NEC GM, 12 yrs Banglalink, ICF-PCC, PMP/PgMP/PfMP, DTM, INSEAD, Cornell SELP) with consistent MMR Rise website &amp; email CTAs.</div>
        <div class="copy-box">Leadership is a practice. I founded MMR Rise (https://mmrrise.com) to help leaders and organizations turn strategic ambition into disciplined, sustainable execution &mdash; through executive coaching, corporate training, advisory, and keynote speaking.

This practice builds on executive coaching and mentoring I have done independently since 2016, backed by 20+ years in telecom, technology, and corporate leadership. My career spans technical sales at ZTE and Huawei, Country Representative &amp; General Manager for NEC Corporation in Bangladesh (full P&amp;L), and nearly 12 years at Banglalink leading Wholesale Business, Regulatory Operations, Corporate Communications &amp; Sustainability, and Stakeholder Relations.

Credentials &amp; Continuous Learning:
&bull; ICF Professional Certified Coach (PCC) &amp; Distinguished Toastmaster (DTM)
&bull; PMI Triple-Credentialed: PMP&reg;, PgMP&reg;, and PfMP&reg;
&bull; INSEAD Leadership Development Programme &amp; Cornell University SELP (CEO Track)

How We Partner Through MMR Rise:
&bull; Executive &amp; CXO Coaching &mdash; 1-on-1 and leadership team coaching (ICF-PCC) for CXOs, founders, and senior leaders.
&bull; Corporate Training &mdash; Leadership, negotiation, sales, and project/program/portfolio management (PMP, PgMP, PfMP cohorts).
&bull; Strategic &amp; Board Consulting &mdash; Organization transformation, PMO governance, stakeholder &amp; government relations, public policy, sustainability, board advisory, and interim CXO roles.
&bull; Keynote Speaking &mdash; Leadership summits, corporate transformation, and high-trust culture.
&bull; Tech &amp; Trade Facilitation &mdash; Market-entry advisory for technology companies entering Bangladesh, alongside corporate trade supplies.

I am also a Partner at Enablers Nest, serve on the Steering Committee of Good Neighbors Bangladesh, and remain open to independent board and CEO advisory mandates.

Let's Connect:
&bull; Book a 20-Min Executive Session: https://mmrrise.com/booking
&bull; Explore MMR Rise: https://mmrrise.com
&bull; Direct Email: mmr@mmrrise.com</div>
      </div>

      <div class="section">
        <div class="sec-title">7. Featured Section Optimization (Drive Traffic Directly to MMR Rise)</div>
        <table class="tbl">
          <thead><tr><th style="width:12%;">Order</th><th style="width:30%;">Featured Item</th><th>Action &amp; Recommended Copy</th></tr></thead>
          <tbody>
            <tr>
              <td><strong>Slot 1</strong></td>
              <td><strong>Book a 20-Min Consultation</strong><br/><code>mmrrise.com/booking</code></td>
              <td><strong>Replace old Calendly link</strong> with <code>https://mmrrise.com/booking</code>. Title: <em>"Book a 20-Min Executive Consultation &mdash; MMR Rise"</em>.</td>
            </tr>
            <tr>
              <td><strong>Slot 2</strong></td>
              <td><strong>MMR Rise Official Platform</strong><br/><code>mmrrise.com</code></td>
              <td><strong>Add new link</strong> to <code>https://mmrrise.com</code>. Title: <em>"MMR Rise &mdash; Executive Coaching, Consulting &amp; Training"</em>.</td>
            </tr>
            <tr>
              <td><strong>Slot 3</strong></td>
              <td><strong>ICF-PCC Credential</strong></td>
              <td><strong>Keep</strong> existing Featured certification (strongest third-party trust signal for coaching buyers).</td>
            </tr>
            <tr>
              <td><strong>Slot 4</strong></td>
              <td><strong>CEO Recommendations</strong></td>
              <td><strong>Keep</strong> existing featured recommendations (Sohael Reza, Kazi Reshad Islam) &mdash; high-converting social proof.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="footer">
      <span>M Mukhlesur Rahman, PCC &bull; Personal Profile &amp; MMR Rise Brand Alignment</span>
      <span>Page 3 of 4</span>
    </div>
  </div>

  <!-- PAGE 4: FOUNDER EXPERIENCE + CHECKLIST -->
  <div class="page">
    <div class="page-body">
      <div class="section">
        <div class="sec-title">8. Upgraded "Founder &amp; Coach &mdash; MMR Rise" Experience Copy</div>
        <div class="note">Aligned with the MMR Rise Company Page &amp; Website while preserving all 6 authentic practice areas:</div>
        <div class="copy-box">Founder &amp; Principal Executive Coach at MMR Rise (https://mmrrise.com) &mdash; an executive advisory, coaching, training, and consulting firm helping leaders and organizations grow with clarity and disciplined execution.

&bull; Executive &amp; Leadership Coaching: 1-on-1 and group coaching retainers (3 months to 2 years) grounded in ICF-PCC standards.
&bull; Corporate Training &amp; Cohorts: Leadership, management, negotiation, and PMP&reg;/PgMP&reg;/PfMP&reg; cohorts in Dhaka, Chattogram, and globally online.
&bull; Strategic &amp; Board Consulting: Organizational transformation, PMO setup, vision/mission/values alignment, stakeholder &amp; government relations, public policy, sustainability, board advisory, and interim CXO leadership.
&bull; Keynote Speaking: Corporate summits and leadership offsites on transformation and self-leadership.
&bull; Tech &amp; Trade Wings: Market-entry &amp; business development advisory for global tech firms entering Bangladesh, plus corporate trade supply solutions.

Book a 20-minute session: https://mmrrise.com/booking | Email: mmr@mmrrise.com</div>
      </div>

      <div class="section">
        <div class="sec-title">9. 10-Minute Implementation Checklist</div>
        <table class="tbl">
          <thead><tr><th style="width:10%;">Step</th><th style="width:32%;">Action</th><th>File / Link Needed</th></tr></thead>
          <tbody>
            <tr><td><strong>1</strong></td><td>Upload new Personal Cover Banner</td><td><code>Coach-MMR-LinkedIn-Banner-Navy.png</code> (or Light / Charcoal)</td></tr>
            <tr><td><strong>2</strong></td><td>Replace Headline (fix <code>I</code> typos)</td><td>Copy Option A from Section 2</td></tr>
            <tr><td><strong>3</strong></td><td>Add Premium Top Custom Link &amp; Website</td><td><code>https://mmrrise.com/booking</code> &amp; <code>https://mmrrise.com</code></td></tr>
            <tr><td><strong>4</strong></td><td>Update About, Services &amp; Experience</td><td>Copy Sections 5, 6 &amp; 8 (unifies email to <code>mmr@mmrrise.com</code>)</td></tr>
            <tr><td><strong>5</strong></td><td>Update Featured Cards 1 &amp; 2</td><td>Link to <code>mmrrise.com/booking</code> &amp; <code>mmrrise.com</code></td></tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="footer">
      <span>M Mukhlesur Rahman, PCC &bull; https://linkedin.com/in/coachmmr &bull; https://mmrrise.com</span>
      <span>Page 4 of 4</span>
    </div>
  </div>

</body>
</html>"""


def main() -> None:
    font_css = build_font_css()
    logo_white = b64_file(ASSETS_DIR / "mmr-rise-logo-white.png", "image/png")
    logo_color = b64_file(ASSETS_DIR / "mmr-rise-logo-color.png", "image/png")
    icon_white = b64_file(ASSETS_DIR / "mmr-rise-icon-white.png", "image/png")
    icon_navy = b64_file(ASSETS_DIR / "mmr-rise-icon-navy.png", "image/png")

    p_navy = BASE_DIR / "Coach-MMR-LinkedIn-Banner-Navy.png"
    p_light = BASE_DIR / "Coach-MMR-LinkedIn-Banner-Light.png"
    p_char = BASE_DIR / "Coach-MMR-LinkedIn-Banner-Charcoal.png"

    render_png(make_personal_banner_html(font_css, logo_white, icon_white, "navy"), p_navy, 3168, 792)
    render_png(make_personal_banner_html(font_css, logo_color, icon_navy, "light"), p_light, 3168, 792)
    render_png(make_personal_banner_html(font_css, logo_white, icon_white, "charcoal"), p_char, 3168, 792)
    print("BANNERS_OK:", p_navy, p_light, p_char)

    out_pdf = BASE_DIR / "Coach-MMR-LinkedIn-Personal-Profile-Guide.pdf"
    pdf_html = make_guide_pdf_html(
        font_css=font_css,
        logo_white=logo_white,
        banner_navy_uri=b64_file(p_navy, "image/png"),
        banner_light_uri=b64_file(p_light, "image/png"),
        banner_charcoal_uri=b64_file(p_char, "image/png"),
    )
    render_pdf(pdf_html, out_pdf)
    print("PDF_OK:", out_pdf)


if __name__ == "__main__":
    main()
