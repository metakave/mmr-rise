#!/usr/bin/env python3
"""
Generates an executive, boardroom-ready PDF guide:
  /home/sojib/mmr/mmr-rise/docs/linkedin/MMR-Rise-LinkedIn-Optimization-Guide.pdf
Includes:
  - Visual preview of recommended Profile + Banner pairing
  - Copy-paste ready Tagline, Overview, Specialties
  - LinkedIn Admin Setup Checklist (Website, Locations, CTA, Image Specs)
"""

import base64
import subprocess
import tempfile
from pathlib import Path

BASE_DIR = Path("/home/sojib/mmr/mmr-rise/docs/linkedin")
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
    ]
    return "\n".join(
        f"@font-face {{ font-family: '{fam}'; font-style: normal; font-weight: {wt}; "
        f"font-display: block; src: url('{b64_file(FONTS_DIR / fn, 'font/woff2')}') format('woff2'); }}"
        for fam, wt, fn in specs
    )


def main() -> None:
    font_css = build_font_css()
    logo_uri = b64_file(ASSETS_DIR / "mmr-rise-logo-white.png", "image/png")
    banner_navy_uri = b64_file(BASE_DIR / "MMR-Rise-LinkedIn-Banner-Navy.png", "image/png")
    profile_light_uri = b64_file(BASE_DIR / "MMR-Rise-LinkedIn-Profile-Light.png", "image/png")
    banner_light_uri = b64_file(BASE_DIR / "MMR-Rise-LinkedIn-Banner-Light.png", "image/png")
    profile_navy_uri = b64_file(BASE_DIR / "MMR-Rise-LinkedIn-Profile-Navy.png", "image/png")

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>MMR Rise — LinkedIn Company Page Optimization Guide</title>
<style>
{font_css}
@page {{
  size: A4;
  margin: 14mm 15mm;
}}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{
  font-family: 'Inter', -apple-system, sans-serif;
  color: #0F172A;
  font-size: 10pt;
  line-height: 1.55;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}}
.hero {{
  background: linear-gradient(125deg, #0A1931 0%, #10284A 100%);
  color: #FFFFFF;
  padding: 18px 22px;
  border-radius: 10px;
  border-bottom: 3px solid #D98A1C;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}}
.hero-left h1 {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 16.5pt;
  font-weight: 800;
  letter-spacing: -0.3px;
  margin-bottom: 3px;
}}
.hero-left p {{
  font-size: 9pt;
  color: #CBD5E1;
}}
.hero-logo {{
  height: 36px;
  width: auto;
}}
.section {{
  margin-bottom: 14px;
  page-break-inside: avoid;
}}
.sec-title {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 11pt;
  font-weight: 800;
  color: #0A1931;
  border-left: 3.5px solid #D98A1C;
  padding: 3px 9px;
  background: #F8FAFC;
  margin-bottom: 8px;
  border-radius: 0 5px 5px 0;
}}
.copy-box {{
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-radius: 8px;
  padding: 11px 14px;
  font-size: 9.3pt;
  color: #1E293B;
  white-space: pre-wrap;
  line-height: 1.52;
}}
.copy-box strong {{
  color: #0A1931;
}}
.note-line {{
  font-size: 8.5pt;
  color: #64748B;
  margin-bottom: 5px;
}}
.preview-wrap {{
  border: 1px solid #CBD5E1;
  border-radius: 10px;
  overflow: hidden;
  background: #FFFFFF;
  margin-bottom: 10px;
}}
.mockup-banner {{
  position: relative;
  width: 100%;
  background: #0A1931;
}}
.mockup-banner img.bnr {{
  width: 100%;
  height: auto;
  display: block;
}}
.mockup-profile {{
  position: absolute;
  left: 22px;
  bottom: -24px;
  width: 68px;
  height: 68px;
  border-radius: 8px;
  border: 3px solid #FFFFFF;
  box-shadow: 0 4px 10px rgba(10,25,49,0.18);
  overflow: hidden;
  background: #FFFFFF;
}}
.mockup-profile img {{
  width: 100%;
  height: 100%;
  display: block;
}}
.mockup-meta {{
  padding: 30px 22px 12px;
  font-size: 8.5pt;
  color: #475569;
}}
.mockup-meta strong {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 11.5pt;
  color: #0A1931;
  display: block;
}}
.alt-grid {{
  display: grid;
  grid-template-columns: 1fr 120px;
  gap: 10px;
  align-items: center;
  margin-top: 8px;
}}
.alt-card {{
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  padding: 6px;
  background: #FFFFFF;
  text-align: center;
}}
.alt-card img {{
  width: 100%;
  height: auto;
  display: block;
  border-radius: 4px;
}}
.alt-lbl {{
  font-size: 7.5pt;
  color: #64748B;
  margin-top: 4px;
}}
table.chk {{
  width: 100%;
  border-collapse: collapse;
  font-size: 9pt;
}}
table.chk th {{
  background: #0A1931;
  color: #FFFFFF;
  text-align: left;
  padding: 6px 9px;
  font-size: 8.3pt;
}}
table.chk td {{
  padding: 6px 9px;
  border: 1px solid #E2E8F0;
  vertical-align: top;
}}
table.chk tr:nth-child(even) td {{
  background: #F8FAFC;
}}
.pill {{
  display: inline-block;
  font-size: 7.5pt;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  background: #FEF3C7;
  color: #92400E;
}}
.page-break {{ page-break-before: always; }}
.footer {{
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px solid #E2E8F0;
  font-size: 8pt;
  color: #64748B;
  display: flex;
  justify-content: space-between;
}}
</style>
</head>
<body>

  <div class="hero">
    <div class="hero-left">
      <h1>MMR Rise — LinkedIn Company Page Optimization Guide</h1>
      <p>Executive Brand Assets, Copy-Paste About Content &amp; Admin Configuration Checklist</p>
    </div>
    <img class="hero-logo" src="{logo_uri}" alt="MMR Rise" />
  </div>

  <!-- VISUAL MOCKUP -->
  <div class="section">
    <div class="sec-title">1. Recommended Visual Pairing (Restrained Executive Palette)</div>
    <div class="note-line"><strong>Recommended:</strong> Executive Navy Banner (2256 &times; 382 px) + Crisp White Profile Logo (800 &times; 800 px). Left zone stays clear of LinkedIn's profile overlap.</div>
    <div class="preview-wrap">
      <div class="mockup-banner">
        <img class="bnr" src="{banner_navy_uri}" alt="MMR Rise Navy Banner" />
        <div class="mockup-profile">
          <img src="{profile_light_uri}" alt="MMR Rise Light Profile" />
        </div>
      </div>
      <div class="mockup-meta">
        <strong>MMR Rise</strong>
        Unlocking Potential. Elevating Organizations. | Executive Coaching, PMO &amp; Strategic Consulting
      </div>
    </div>

    <div class="alt-grid">
      <div class="alt-card">
        <img src="{banner_light_uri}" alt="Light Banner Option" />
        <div class="alt-lbl">Alternative: Minimalist Light Banner (MMR-Rise-LinkedIn-Banner-Light.png)</div>
      </div>
      <div class="alt-card">
        <img src="{profile_navy_uri}" alt="Navy Profile Option" style="max-height:68px; width:auto; margin:0 auto;" />
        <div class="alt-lbl">Navy Profile (800&times;800)</div>
      </div>
    </div>
  </div>

  <!-- TAGLINE -->
  <div class="section">
    <div class="sec-title">2. Page Tagline (Copy &amp; Paste into LinkedIn Admin &rarr; Page Info)</div>
    <div class="note-line">Replaces generic "Unlocking Potential" (88 characters &mdash; fits LinkedIn's 120-char limit):</div>
    <div class="copy-box">Unlocking Potential. Elevating Organizations. | Executive Coaching, PMO &amp; Strategic Consulting</div>
  </div>

  <!-- SPECIALTIES -->
  <div class="section">
    <div class="sec-title">3. Specialties (16 High-Intent Keywords for LinkedIn Search)</div>
    <div class="copy-box">Executive Coaching, Management Consulting, Project Portfolio Management, PMO Advisory, Program Management, Leadership Development, Organizational Transformation, Corporate Training, Agile Transformation, Strategic Planning, C-Suite Coaching, Change Management, OKR Implementation, Keynote Speaking, Mentoring Program, Sustainability</div>
  </div>

  <div class="page-break"></div>

  <!-- OVERVIEW -->
  <div class="section">
    <div class="sec-title">4. About Overview Description (Copy &amp; Paste into LinkedIn Overview)</div>
    <div class="note-line">Structured for C-suite decision-makers and HR Directors: establishes founder credentials, clear 4-pillar services, R.I.S.E. framework, and direct booking CTA.</div>
    <div class="copy-box">MMR Rise is an executive advisory, leadership coaching, and management consulting firm dedicated to helping leaders and organizations achieve measurable, sustainable growth.

Led by Mukhlesur Rahman (PMP&reg;, PgMP&reg;, PfMP&reg;, ICF-PCC, DTM), we partner with C-suite executives, project leaders, and corporate teams across industries to turn strategic vision into disciplined execution.

What We Deliver:
&bull; Executive &amp; C-Suite Coaching &mdash; 1-on-1 leadership retainers, 360&deg; feedback, and ICF-accredited coaching for senior decision-makers.
&bull; Strategic &amp; PMO Consulting &mdash; Portfolio/Program governance, PMO setup, Agile transformation, and organizational restructuring.
&bull; Corporate Training &amp; Capability Building &mdash; Customized workshops on Project Management, OKRs, Change Management, and High-Performance Teams.
&bull; Keynote Speaking &amp; Leadership Summits &mdash; High-impact sessions on strategic execution, resilience, and future-ready leadership.

Grounded in our proprietary R.I.S.E. Transformation Framework, we believe organizations grow best when people grow with them.

Connect With Us:
&bull; Website: https://mmrrise.com
&bull; Book a 20-Min Executive Consultation: https://mmrrise.com/booking
&bull; Email: mmr@mmrrise.com</div>
  </div>

  <!-- ADMIN FIXES CHECKLIST -->
  <div class="section">
    <div class="sec-title">5. LinkedIn Page Admin Checklist (Action Items)</div>
    <table class="chk">
      <thead>
        <tr><th style="width:24%;">Setting / Field</th><th style="width:22%;">Current Issue</th><th>Recommended Update</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Website URL</strong></td>
          <td><span class="pill">Missing</span> Not shown on About</td>
          <td>Add <code>https://mmrrise.com</code> in Admin &rarr; Edit page &rarr; Page info &rarr; Website.</td>
        </tr>
        <tr>
          <td><strong>Headquarters / Locations</strong></td>
          <td>Only "Dhaka, Dhaka"</td>
          <td>Add full suite address: <code>Gulshan-2, Dhaka-1212, Bangladesh</code> under Locations.</td>
        </tr>
        <tr>
          <td><strong>Custom CTA Button</strong></td>
          <td>Verify destination URL</td>
          <td>Point "Request services" / "Visit website" button to <code>https://mmrrise.com/booking</code>.</td>
        </tr>
        <tr>
          <td><strong>Profile &amp; Cover Files</strong></td>
          <td>Plain white / cut banner</td>
          <td>Upload <code>MMR-Rise-LinkedIn-Profile-Light.png</code> &amp; <code>MMR-Rise-LinkedIn-Banner-Navy.png</code>.</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="footer">
    <span>MMR Rise &bull; Executive Advisory &amp; Leadership Platform</span>
    <span>https://mmrrise.com &bull; mmr@mmrrise.com</span>
  </div>

</body>
</html>"""

    out_pdf = BASE_DIR / "MMR-Rise-LinkedIn-Optimization-Guide.pdf"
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
        print(f"PDF_GENERATED: {out_pdf}")
    finally:
        tmp_html.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
