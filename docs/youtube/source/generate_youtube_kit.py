#!/usr/bin/env python3
"""
M Mukhlesur Rahman, PCC (youtube.com/@CoachMMR)
Complete Executive YouTube Channel Brand Kit & Optimization Guide Generator

Generates in /home/sojib/mmr/mmr-rise/docs/youtube/:
  1. Coach-MMR-YouTube-Banner-Navy.png          (2560 x 1440 px — TV/Desktop/Mobile Safe-Zone)
  2. Coach-MMR-YouTube-Banner-Light.png         (2560 x 1440 px — Minimalist White/Slate)
  3. Coach-MMR-YouTube-Banner-Charcoal.png      (2560 x 1440 px — Boardroom Charcoal)
  4. MMR-Rise-YouTube-Watermark-150x150.png     (150 x 150 px — Transparent Video Watermark)
  5. Coach-MMR-YouTube-Thumbnail-Navy.png       (1280 x 720 px — Reusable Executive Thumbnail Template)
  6. Coach-MMR-YouTube-Thumbnail-Light.png      (1280 x 720 px — Minimalist Light Thumbnail Template)
  7. Coach-MMR-YouTube-Optimization-Guide.pdf   (4-Page Executive Audit & Copy-Paste Studio Playbook)
"""

import base64
import subprocess
import tempfile
from pathlib import Path

BASE_DIR = Path("/home/sojib/mmr/mmr-rise/docs/youtube")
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


def render_png(html: str, out_path: Path, width: int, height: int, transparent: bool = False) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as tf:
        tf.write(html)
        tmp_html = Path(tf.name)
    try:
        cmd = [
            CHROME_BIN,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--hide-scrollbars",
            f"--window-size={width},{height}",
            "--force-device-scale-factor=1",
        ]
        if transparent:
            cmd.append("--default-background-color=00000000")
        cmd += [f"--screenshot={out_path}", tmp_html.as_uri()]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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


def make_youtube_banner_html(font_css: str, logo_uri: str, icon_uri: str, theme: str) -> str:
    """
    Official YouTube Channel Art Spec: 2560 x 1440 px.
    - Desktop visible strip: 2560 x 423 px (centered vertically: y=508..931)
    - Universal Mobile+Desktop Safe Area: 1546 x 423 px (centered: x=507..2053, y=508..931)
    ALL typography and brand marks sit cleanly inside the 1546 x 423 safe box!
    """
    if theme == "navy":
        bg = "linear-gradient(125deg, #071326 0%, #0A1931 52%, #10284A 100%)"
        grid_col = "rgba(255, 255, 255, 0.032)"
        strip_bg = "rgba(255, 255, 255, 0.018)"
        strip_border = "rgba(255, 255, 255, 0.07)"
        eyebrow_col = "#94A3B8"
        title_col = "#FFFFFF"
        sub_col = "#CBD5E1"
        cred_col = "#E2E8F0"
        divider_col = "rgba(255, 255, 255, 0.16)"
        badge_bg = "rgba(255, 255, 255, 0.055)"
        badge_border = "rgba(255, 255, 255, 0.15)"
        domain_col = "#E5A035"
        wm_op = "0.05"
    elif theme == "charcoal":
        bg = "linear-gradient(125deg, #111827 0%, #171F2E 52%, #1F2937 100%)"
        grid_col = "rgba(255, 255, 255, 0.028)"
        strip_bg = "rgba(255, 255, 255, 0.015)"
        strip_border = "rgba(255, 255, 255, 0.07)"
        eyebrow_col = "#9CA3AF"
        title_col = "#F9FAFB"
        sub_col = "#D1D5DB"
        cred_col = "#E5E7EB"
        divider_col = "rgba(255, 255, 255, 0.15)"
        badge_bg = "rgba(255, 255, 255, 0.05)"
        badge_border = "rgba(255, 255, 255, 0.14)"
        domain_col = "#E5A035"
        wm_op = "0.045"
    else:  # light
        bg = "linear-gradient(125deg, #F8FAFC 0%, #FFFFFF 52%, #F1F5F9 100%)"
        grid_col = "rgba(10, 25, 49, 0.032)"
        strip_bg = "rgba(10, 25, 49, 0.012)"
        strip_border = "rgba(10, 25, 49, 0.07)"
        eyebrow_col = "#64748B"
        title_col = "#0A1931"
        sub_col = "#334155"
        cred_col = "#1E293B"
        divider_col = "rgba(10, 25, 49, 0.14)"
        badge_bg = "#FFFFFF"
        badge_border = "#CBD5E1"
        domain_col = "#B86E08"
        wm_op = "0.04"

    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
{font_css}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 2560px; height: 1440px; overflow: hidden;
  background: {bg};
  font-family: 'Inter', sans-serif;
  position: relative;
}}
.grid-bg {{
  position: absolute; inset: 0;
  background-image:
    linear-gradient(to right, {grid_col} 1px, transparent 1px),
    linear-gradient(to bottom, {grid_col} 1px, transparent 1px);
  background-size: 72px 72px;
}}
.watermark-left {{
  position: absolute; left: 90px; top: 50%; transform: translateY(-50%);
  width: 360px; height: auto; opacity: {wm_op};
}}
.watermark-right {{
  position: absolute; right: 90px; top: 50%; transform: translateY(-50%);
  width: 360px; height: auto; opacity: {wm_op};
}}
/* Desktop 2560 x 423 central band */
.desktop-band {{
  position: absolute; left: 0; right: 0; top: 508px; height: 424px;
  background: {strip_bg};
  border-top: 2px solid {strip_border};
  border-bottom: 2px solid {strip_border};
  display: flex; align-items: center; justify-content: center;
}}
.gold-band-top {{
  position: absolute; top: 0; left: 507px; right: 507px; height: 4px;
  background: linear-gradient(90deg, transparent, #D98A1C 15%, #D98A1C 85%, transparent);
}}
/* Universal 1546 x 423 Safe Zone (Guaranteed visible on Mobile, Tablet, Desktop & TV) */
.safe-zone {{
  width: 1480px; height: 390px;
  display: flex; align-items: center; justify-content: space-between;
  gap: 54px;
  padding: 0 24px;
}}
.left-col {{
  flex: 1;
}}
.eyebrow-row {{
  display: flex; align-items: center; gap: 16px;
  margin-bottom: 16px;
}}
.gold-tick {{
  width: 44px; height: 3.5px; border-radius: 2px; background: #D98A1C; flex-shrink: 0;
}}
.eyebrow {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 18px; font-weight: 700; letter-spacing: 3.2px;
  text-transform: uppercase; color: {eyebrow_col};
}}
.name-title {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 62px; font-weight: 800; letter-spacing: -1.1px;
  color: {title_col}; line-height: 1.08;
  margin-bottom: 14px;
}}
.subtitle {{
  font-size: 24px; font-weight: 500; color: {sub_col};
  margin-bottom: 24px;
}}
.creds {{
  display: flex; align-items: center; flex-wrap: wrap; gap: 16px;
  padding-top: 18px;
  border-top: 1.5px solid {divider_col};
}}
.cred {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 19px; font-weight: 600; color: {cred_col};
}}
.dot {{
  width: 5px; height: 5px; border-radius: 50%; background: #D98A1C;
}}
.right-card {{
  width: 340px; flex-shrink: 0;
  background: {badge_bg};
  border: 1.5px solid {badge_border};
  border-radius: 18px;
  padding: 28px 26px;
  display: flex; flex-direction: column; align-items: center; text-align: center;
}}
.right-card img {{
  height: 62px; width: auto; display: block; margin-bottom: 16px;
}}
.right-card .rc-role {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px; font-weight: 700; letter-spacing: 2.2px;
  text-transform: uppercase; color: {eyebrow_col};
  margin-bottom: 6px;
}}
.right-card .rc-url {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 21px; font-weight: 800; color: {domain_col};
  letter-spacing: 0.2px;
}}
.right-card .rc-sub {{
  font-size: 14px; color: {sub_col}; margin-top: 8px;
}}
</style></head>
<body>
  <div class="grid-bg"></div>
  <img class="watermark-left" src="{icon_uri}" alt="" />
  <img class="watermark-right" src="{icon_uri}" alt="" />

  <div class="desktop-band">
    <div class="gold-band-top"></div>
    <div class="safe-zone">
      <div class="left-col">
        <div class="eyebrow-row">
          <div class="gold-tick"></div>
          <div class="eyebrow">Executive Coaching &bull; Leadership &bull; 2&times; TEDx Speaker</div>
        </div>
        <div class="name-title">Leadership Is a Practice.</div>
        <div class="subtitle">Practical insights for CXOs, managers &amp; emerging leaders &mdash; by M Mukhlesur Rahman</div>
        <div class="creds">
          <span class="cred">ICF-PCC</span><span class="dot"></span>
          <span class="cred">PMP&reg; &middot; PgMP&reg; &middot; PfMP&reg;</span><span class="dot"></span>
          <span class="cred">DTM</span><span class="dot"></span>
          <span class="cred">INSEAD &middot; Cornell SELP</span>
        </div>
      </div>

      <div class="right-card">
        <img src="{logo_uri}" alt="MMR Rise" />
        <div class="rc-role">Founder &amp; Coach</div>
        <div class="rc-url">mmrrise.com</div>
        <div class="rc-sub">20-Min Session &bull; @CoachMMR</div>
      </div>
    </div>
  </div>
</body></html>"""


def make_watermark_html(icon_white_uri: str) -> str:
    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 150px; height: 150px; overflow: hidden;
  background: transparent;
  display: flex; align-items: center; justify-content: center;
}}
.badge {{
  width: 136px; height: 136px;
  border-radius: 26px;
  background: rgba(10, 25, 49, 0.88);
  border: 2.5px solid rgba(217, 138, 28, 0.85);
  display: flex; align-items: center; justify-content: center;
}}
.badge img {{
  width: 82px; height: auto; display: block;
}}
</style></head>
<body>
  <div class="badge">
    <img src="{icon_white_uri}" alt="MMR Rise" />
  </div>
</body></html>"""


def make_thumbnail_html(font_css: str, logo_uri: str, icon_uri: str, dark: bool) -> str:
    if dark:
        bg = "linear-gradient(125deg, #071326 0%, #0A1931 58%, #122C52 100%)"
        grid_col = "rgba(255,255,255,0.035)"
        pill_bg = "rgba(217,138,28,0.16)"
        pill_col = "#F4B350"
        pill_bd = "rgba(217,138,28,0.45)"
        title_col = "#FFFFFF"
        sub_col = "#CBD5E1"
        foot_col = "#94A3B8"
        slot_bg = "rgba(255,255,255,0.04)"
        slot_bd = "rgba(255,255,255,0.18)"
        slot_txt = "#94A3B8"
    else:
        bg = "linear-gradient(125deg, #F8FAFC 0%, #FFFFFF 58%, #EEF2F7 100%)"
        grid_col = "rgba(10,25,49,0.035)"
        pill_bg = "#FEF3C7"
        pill_col = "#92400E"
        pill_bd = "#FCD34D"
        title_col = "#0A1931"
        sub_col = "#334155"
        foot_col = "#64748B"
        slot_bg = "#F1F5F9"
        slot_bd = "#CBD5E1"
        slot_txt = "#64748B"

    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
{font_css}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 1280px; height: 720px; overflow: hidden;
  background: {bg};
  font-family: 'Inter', sans-serif;
  position: relative;
}}
.grid {{
  position: absolute; inset: 0;
  background-image:
    linear-gradient(to right, {grid_col} 1px, transparent 1px),
    linear-gradient(to bottom, {grid_col} 1px, transparent 1px);
  background-size: 56px 56px;
}}
.top-bar {{ position: absolute; top: 0; left: 0; right: 0; height: 8px; background: #D98A1C; }}
.wrap {{
  position: relative; z-index: 2;
  width: 100%; height: 100%;
  padding: 54px 64px;
  display: flex; align-items: stretch; justify-content: space-between; gap: 48px;
}}
.left {{
  flex: 1;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.brand-row {{
  display: flex; align-items: center; gap: 18px;
}}
.brand-row img {{ height: 42px; width: auto; }}
.ep-pill {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 15px; font-weight: 800; letter-spacing: 2px; text-transform: uppercase;
  padding: 7px 16px; border-radius: 999px;
  background: {pill_bg}; color: {pill_col}; border: 1.5px solid {pill_bd};
}}
.main-copy {{
  margin: auto 0;
}}
.headline {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 64px; font-weight: 800; line-height: 1.08; letter-spacing: -1.4px;
  color: {title_col};
  margin-bottom: 22px;
}}
.headline .hl {{ color: #D98A1C; }}
.sub {{
  font-size: 24px; font-weight: 500; color: {sub_col}; line-height: 1.38;
}}
.footer-row {{
  display: flex; align-items: center; gap: 14px;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 18px; font-weight: 700; color: {foot_col};
}}
.footer-row .bar {{ width: 32px; height: 3px; background: #D98A1C; border-radius: 2px; }}
.right-slot {{
  width: 420px; flex-shrink: 0;
  border-radius: 22px;
  background: {slot_bg};
  border: 2px dashed {slot_bd};
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; padding: 30px;
  position: relative; overflow: hidden;
}}
.right-slot img {{ width: 120px; opacity: 0.14; margin-bottom: 18px; }}
.right-slot .lbl {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 18px; font-weight: 700; color: {slot_txt}; letter-spacing: 0.6px;
}}
.right-slot .hint {{
  font-size: 14px; color: {slot_txt}; opacity: 0.8; margin-top: 8px;
}}
</style></head>
<body>
  <div class="grid"></div>
  <div class="top-bar"></div>
  <div class="wrap">
    <div class="left">
      <div class="brand-row">
        <img src="{logo_uri}" alt="MMR Rise" />
        <span class="ep-pill">Executive Coaching</span>
      </div>
      <div class="main-copy">
        <div class="headline">Lead Yourself<br/><span class="hl">Before</span> Leading<br/>Others.</div>
        <div class="sub">3 Practical Shifts Every Senior Leader Needs</div>
      </div>
      <div class="footer-row">
        <span class="bar"></span>
        <span>M Mukhlesur Rahman, ICF-PCC &bull; @CoachMMR</span>
      </div>
    </div>
    <div class="right-slot">
      <img src="{icon_uri}" alt="" />
      <div class="lbl">SPEAKER PORTRAIT ZONE</div>
      <div class="hint">Place transparent cutout of Coach MMR here (keep bottom-right clear for YouTube timestamp)</div>
    </div>
  </div>
</body></html>"""


def make_pdf_html(
    font_css: str,
    logo_white: str,
    banner_navy_crop_uri: str,
    banner_light_crop_uri: str,
    banner_char_crop_uri: str,
    watermark_uri: str,
    thumb_navy_uri: str,
    thumb_light_uri: str,
) -> str:
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Coach MMR (youtube.com/@CoachMMR) — YouTube Channel Optimization Guide</title>
<style>
{font_css}
@page {{ size: A4; margin: 12mm 14mm; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{
  font-family: 'Inter', -apple-system, sans-serif;
  color: #0F172A; font-size: 9.1pt; line-height: 1.46;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}}
.page {{ min-height: 271mm; display: flex; flex-direction: column; page-break-after: always; }}
.page:last-child {{ page-break-after: auto; }}
.page-body {{ flex: 1; }}
.hero {{
  background: linear-gradient(125deg, #071326 0%, #0A1931 58%, #11294D 100%);
  color: #FFFFFF; padding: 15px 20px; border-radius: 10px;
  border-bottom: 3px solid #D98A1C;
  display: flex; align-items: center; justify-content: space-between; gap: 14px;
  margin-bottom: 13px;
}}
.hero h1 {{ font-family: 'Plus Jakarta Sans', sans-serif; font-size: 15pt; font-weight: 800; letter-spacing: -0.3px; margin-bottom: 3px; }}
.hero p {{ font-size: 8.4pt; color: #CBD5E1; }}
.hero-logo {{ height: 32px; width: auto; }}
.section {{ margin-bottom: 12px; page-break-inside: avoid; }}
.sec-title {{
  font-family: 'Plus Jakarta Sans', sans-serif; font-size: 10.2pt; font-weight: 800;
  color: #0A1931; border-left: 3.5px solid #D98A1C; padding: 3px 9px;
  background: #F8FAFC; margin-bottom: 6px; border-radius: 0 5px 5px 0;
}}
.note {{ font-size: 8.1pt; color: #64748B; margin-bottom: 5px; }}
.copy-box {{
  background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px;
  padding: 9px 12px; font-size: 8.8pt; color: #1E293B; white-space: pre-wrap; line-height: 1.48;
}}
.yt-mock {{
  border: 1px solid #CBD5E1; border-radius: 10px; overflow: hidden; background: #FFFFFF; margin-bottom: 8px;
}}
.yt-banner-strip {{
  width: 100%; aspect-ratio: 2560 / 424; overflow: hidden; background: #0A1931;
}}
.yt-banner-strip img {{
  width: 100%; height: 100%; object-fit: cover; object-position: center; display: block;
}}
.yt-header-row {{
  display: flex; align-items: center; gap: 14px; padding: 12px 16px;
}}
.yt-avatar {{
  width: 56px; height: 56px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(145deg, #1E293B, #0A1931); color: #FFFFFF;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11.5pt; font-weight: 800;
}}
.yt-ch-name {{ font-family: 'Plus Jakarta Sans', sans-serif; font-size: 11.5pt; font-weight: 800; color: #0F172A; }}
.yt-ch-meta {{ font-size: 8pt; color: #64748B; margin-top: 2px; }}
.yt-ch-link {{ font-size: 8pt; color: #0A66C2; font-weight: 600; margin-top: 3px; }}
.grid-2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }}
.grid-3 {{ display: grid; grid-template-columns: 1fr 1fr 96px; gap: 8px; align-items: stretch; }}
.card-box {{
  border: 1px solid #E2E8F0; border-radius: 8px; padding: 6px; background: #FFFFFF;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.card-box img.strip {{ width: 100%; aspect-ratio: 2560 / 424; object-fit: cover; border-radius: 4px; display: block; }}
.card-box img.thumb {{ width: 100%; height: auto; border-radius: 5px; display: block; }}
.card-lbl {{ font-size: 7.3pt; color: #64748B; text-align: center; margin-top: 4px; }}
table.tbl {{ width: 100%; border-collapse: collapse; font-size: 8.4pt; }}
table.tbl th {{ background: #0A1931; color: #FFFFFF; text-align: left; padding: 5.5px 8px; font-size: 7.8pt; }}
table.tbl td {{ padding: 5px 8px; border: 1px solid #E2E8F0; vertical-align: top; }}
table.tbl tr:nth-child(even) td {{ background: #F8FAFC; }}
.pill-red {{ display: inline-block; font-size: 7pt; font-weight: 700; padding: 1px 6px; border-radius: 4px; background: #FEE2E2; color: #991B1B; }}
.pill-amb {{ display: inline-block; font-size: 7pt; font-weight: 700; padding: 1px 6px; border-radius: 4px; background: #FEF3C7; color: #92400E; }}
.pill-grn {{ display: inline-block; font-size: 7pt; font-weight: 700; padding: 1px 6px; border-radius: 4px; background: #DCFCE7; color: #166534; }}
code {{ background: #EEF2FF; color: #3730A3; padding: 1px 4px; border-radius: 3px; font-size: 8pt; font-family: ui-monospace, monospace; }}
.footer {{
  margin-top: 10px; padding-top: 7px; border-top: 1px solid #E2E8F0;
  font-size: 7.7pt; color: #64748B; display: flex; justify-content: space-between;
}}
</style>
</head>
<body>

  <!-- PAGE 1: VISUAL CHANNEL MOCKUP + THUMBNAILS + WATERMARK -->
  <div class="page">
    <div class="page-body">
      <div class="hero">
        <div>
          <h1>Coach MMR (youtube.com/@CoachMMR) &mdash; YouTube Brand &amp; Growth Guide</h1>
          <p>Executive Channel Art (2560&times;1440), Watermark, Thumbnail Templates, Live Audit &amp; Studio Playbook</p>
        </div>
        <img class="hero-logo" src="{logo_white}" alt="MMR Rise" />
      </div>

      <div class="section">
        <div class="sec-title">1. YouTube Channel Banner Mockup (TV / Desktop / Mobile Safe-Zone Compliant)</div>
        <div class="note">Full image is <strong>2560 &times; 1440 px</strong>; all typography and the MMR Rise badge live strictly inside YouTube's <strong>1546 &times; 423 px</strong> center safe area so zero text is ever cropped on Mobile, Desktop, or TV.</div>
        <div class="yt-mock">
          <div class="yt-banner-strip">
            <img src="{banner_navy_crop_uri}" alt="YouTube Desktop Banner Preview" />
          </div>
          <div class="yt-header-row">
            <div class="yt-avatar">MMR</div>
            <div>
              <div class="yt-ch-name">M Mukhlesur Rahman, PCC &mdash; MMR Rise</div>
              <div class="yt-ch-meta">@CoachMMR &bull; Executive Coach (ICF-PCC) &bull; 2&times; TEDx Speaker &bull; PMP&reg; &middot; PgMP&reg; &middot; PfMP&reg;</div>
              <div class="yt-ch-link">mmrrise.com/booking and 3 more links &rarr;</div>
            </div>
          </div>
        </div>

        <div class="grid-3">
          <div class="card-box">
            <img class="strip" src="{banner_light_crop_uri}" alt="Light Banner" />
            <div class="card-lbl"><strong>Option B (Light):</strong> Coach-MMR-YouTube-Banner-Light.png</div>
          </div>
          <div class="card-box">
            <img class="strip" src="{banner_char_crop_uri}" alt="Charcoal Banner" />
            <div class="card-lbl"><strong>Option C (Charcoal):</strong> Coach-MMR-YouTube-Banner-Charcoal.png</div>
          </div>
          <div class="card-box" style="align-items:center; background:#F8FAFC;">
            <img src="{watermark_uri}" alt="Watermark" style="width:52px; height:52px; margin:4px auto;" />
            <div class="card-lbl"><strong>Watermark</strong><br/>150&times;150 PNG</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="sec-title">2. Reusable Executive Video Thumbnail Templates (1280 &times; 720 px &bull; 16:9 HD)</div>
        <div class="note">Restrained C-suite layout replaces raw auto-captured frames with high-contrast 3&ndash;5 word executive hooks + clean portrait cutout zone (keeping bottom-right clear for YouTube's duration badge).</div>
        <div class="grid-2">
          <div class="card-box">
            <img class="thumb" src="{thumb_navy_uri}" alt="Navy Thumbnail Template" />
            <div class="card-lbl"><strong>Dark Executive:</strong> Coach-MMR-YouTube-Thumbnail-Navy.png</div>
          </div>
          <div class="card-box">
            <img class="thumb" src="{thumb_light_uri}" alt="Light Thumbnail Template" />
            <div class="card-lbl"><strong>Minimalist Light:</strong> Coach-MMR-YouTube-Thumbnail-Light.png</div>
          </div>
        </div>
      </div>
    </div>
    <div class="footer">
      <span>Coach MMR &bull; youtube.com/@CoachMMR &bull; Aligned with MMR Rise (mmrrise.com)</span>
      <span>Page 1 of 4</span>
    </div>
  </div>

  <!-- PAGE 2: LIVE AUDIT + CHANNEL NAME + LINKS + SEO KEYWORDS -->
  <div class="page">
    <div class="page-body">
      <div class="section">
        <div class="sec-title">3. Live Channel Audit Findings from youtube.com/@CoachMMR (8 Gaps to Fix)</div>
        <table class="tbl">
          <thead>
            <tr><th style="width:19%;">Channel Area</th><th style="width:11%;">Priority</th><th style="width:34%;">Current State Found Live</th><th>Executive Fix</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Channel Banner</strong></td>
              <td><span class="pill-red">High</span></td>
              <td><strong>None uploaded.</strong> Blank white/mint background with zero brand message or credentials.</td>
              <td>Upload <code>Coach-MMR-YouTube-Banner-Navy.png</code> (or Charcoal/Light) in Studio &rarr; Customization &rarr; Branding.</td>
            </tr>
            <tr>
              <td><strong>About &amp; Links</strong></td>
              <td><span class="pill-red">High</span></td>
              <td><strong>Completely empty</strong> description &amp; <strong>0 external links</strong>.</td>
              <td>Paste the About description (Section 6) &amp; add 4 links (Booking, Website, LinkedIn Personal, MMR Rise Page).</td>
            </tr>
            <tr>
              <td><strong>Channel Name</strong></td>
              <td><span class="pill-red">High</span></td>
              <td><code>M Mukhlesur Rahman (Shohag)</code> uses personal nickname; omits PCC &amp; MMR Rise.</td>
              <td>Rename to <code>M Mukhlesur Rahman, PCC | MMR Rise</code> (or <code>Coach MMR &mdash; Executive Leadership</code>).</td>
            </tr>
            <tr>
              <td><strong>Public Playlists</strong></td>
              <td><span class="pill-red">High</span></td>
              <td>7 personal/3rd-party bookmark playlists (<code>Simon</code>, <code>TM</code>, <code>FinTech</code>, outdated <code>COVID-19</code> cover) clutter Home tab.</td>
              <td>Set those 7 personal playlists to <strong>Private</strong>; create 4 clean branded MMR Rise series playlists (Section 7).</td>
            </tr>
            <tr>
              <td><strong>Video Watermark</strong></td>
              <td><span class="pill-amb">Medium</span></td>
              <td>No branding watermark on video player.</td>
              <td>Upload <code>MMR-Rise-YouTube-Watermark-150x150.png</code> and set Display Time to <strong>Entire video</strong>.</td>
            </tr>
            <tr>
              <td><strong>Legacy Video (2019)</strong></td>
              <td><span class="pill-amb">Medium</span></td>
              <td><em>Project Management for CKH Network</em> has raw frame thumbnail, empty description, category <em>People &amp; Blogs</em>.</td>
              <td>Update category to <strong>Education</strong>, add clean description + booking CTA, and upload a custom thumbnail.</td>
            </tr>
            <tr>
              <td><strong>Channel Trailer &amp; Shorts</strong></td>
              <td><span class="pill-amb">Medium</span></td>
              <td>No Channel Trailer set; 0 Shorts uploaded.</td>
              <td>Record a 60&ndash;90s welcome trailer &amp; clip 6&ndash;8 vertical Shorts from his Dhaka Podcast &amp; TEDx talks.</td>
            </tr>
            <tr>
              <td><strong>Profile Avatar</strong></td>
              <td><span class="pill-grn">Strong</span></td>
              <td>Clean circular studio headshot (sage blazer, charcoal backdrop) &mdash; warm &amp; authoritative!</td>
              <td><strong>Keep as-is!</strong> Human portrait performs much better than a logo on a personal coaching YouTube channel.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="sec-title">4. Recommended Channel Name &amp; External Links (YouTube Studio &rarr; Basic Info)</div>
        <div class="note"><strong>Recommended Channel Name:</strong> <code>M Mukhlesur Rahman, PCC | MMR Rise</code> &nbsp;<em>(Alternative: <code>Coach MMR &mdash; M Mukhlesur Rahman, PCC</code>)</em> &nbsp;|&nbsp; <strong>Handle:</strong> keep <code>@CoachMMR</code> &nbsp;|&nbsp; <strong>Contact Email:</strong> verify <code>mmr@mmrrise.com</code>.</div>
        <table class="tbl">
          <thead><tr><th style="width:12%;">Order</th><th style="width:34%;">Link Title (Shown on Channel Header)</th><th>Exact URL</th></tr></thead>
          <tbody>
            <tr><td><strong>Link 1</strong></td><td>Book a 20-Min Executive Session</td><td><code>https://mmrrise.com/booking</code></td></tr>
            <tr><td><strong>Link 2</strong></td><td>MMR Rise Official Website</td><td><code>https://mmrrise.com</code></td></tr>
            <tr><td><strong>Link 3</strong></td><td>LinkedIn (Coach MMR)</td><td><code>https://www.linkedin.com/in/coachmmr</code></td></tr>
            <tr><td><strong>Link 4</strong></td><td>MMR Rise on LinkedIn</td><td><code>https://www.linkedin.com/company/mmrrise</code></td></tr>
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="sec-title">5. Channel SEO Keywords (YouTube Studio &rarr; Settings &rarr; Channel &rarr; Basic Info)</div>
        <div class="copy-box">Coach MMR, M Mukhlesur Rahman, MMR Rise, Executive Coaching Bangladesh, ICF PCC Coach, Leadership Development, CXO Coaching, PMP PgMP PfMP Training, PMO Consulting, Organizational Transformation, Corporate Training Dhaka, TEDx Speaker Bangladesh, Strategic Leadership, Board Advisory</div>
      </div>
    </div>
    <div class="footer">
      <span>Coach MMR &bull; youtube.com/@CoachMMR &bull; Aligned with MMR Rise (mmrrise.com)</span>
      <span>Page 2 of 4</span>
    </div>
  </div>

  <!-- PAGE 3: ABOUT DESCRIPTION + PLAYLIST ARCHITECTURE -->
  <div class="page">
    <div class="page-body">
      <div class="section">
        <div class="sec-title">6. Copy-Paste YouTube Channel "About / Description" (Studio &rarr; Customization &rarr; Basic Info)</div>
        <div class="note">First 120 characters appear directly beneath the channel name on YouTube search &amp; header &mdash; engineered for instant C-suite clarity &amp; SEO.</div>
        <div class="copy-box">Leadership is a practice. Welcome to the official channel of M Mukhlesur Rahman (ICF-PCC), Founder of MMR Rise &mdash; helping CXOs, managers, and organizations turn vision into disciplined execution.

Backed by 20+ years of corporate and telecom leadership (ZTE, Huawei, Country GM at NEC Corporation, and nearly 12 years in senior leadership at Banglalink), I share practical, no-fluff lessons on executive leadership, coaching, strategy, and project governance.

Credentials:
&bull; ICF Professional Certified Coach (PCC) &amp; Distinguished Toastmaster (DTM)
&bull; PMI Triple-Credentialed: PMP&reg;, PgMP&reg;, and PfMP&reg;
&bull; 2&times; TEDx Speaker (TEDxBUET &amp; TEDxNorthSouthUniversity)
&bull; INSEAD Leadership Programme &amp; Cornell University SELP (CEO Track)

What You Will Learn Here:
&bull; Executive &amp; CXO Leadership &mdash; Leading yourself before leading others, decision clarity, and boardroom presence
&bull; Coaching Over Directing &mdash; Building high-trust, strengths-based corporate teams
&bull; Project, Program &amp; Portfolio Mastery &mdash; Real-world PMO, PMP, PgMP &amp; PfMP insights
&bull; Talks, Podcasts &amp; Reflections &mdash; Keynotes, TEDx moments, and candid leadership conversations (English &amp; Bangla)

Work With Me / MMR Rise:
&bull; Book a 20-Min Executive Consultation: https://mmrrise.com/booking
&bull; Official Website: https://mmrrise.com
&bull; LinkedIn: https://www.linkedin.com/in/coachmmr
&bull; Business &amp; Speaking Inquiries: mmr@mmrrise.com</div>
      </div>

      <div class="section">
        <div class="sec-title">7. Playlist Cleanup &amp; Executive Home Tab Architecture</div>
        <div class="note"><strong>Immediate Cleanup:</strong> In YouTube Studio &rarr; Content &rarr; Playlists, change visibility of the 7 personal/3rd-party bookmark playlists (<code>Simon</code>, <code>TM</code>, <code>FinTech</code>, <code>Public Speaking</code>, <code>Agile</code>, <code>Empowerer</code>, <code>Intelligent Disobedience</code>) from <strong>Public &rarr; Private</strong> so they stop cluttering the Home tab. Then organize the channel around 4 branded playlists:</div>
        <table class="tbl">
          <thead><tr><th style="width:29%;">Branded Playlist Title</th><th>Purpose &amp; Content Inside</th></tr></thead>
          <tbody>
            <tr><td><strong>1. Executive Leadership &amp; Coaching</strong></td><td>Core 5&ndash;12 min videos by Coach MMR on CXO mindset, delegation, self-leadership &amp; coaching frameworks.</td></tr>
            <tr><td><strong>2. Keynotes, TEDx &amp; Podcast Appearances</strong></td><td>Move the 1h 07m <em>Dhaka Podcast</em> episode (currently inside <code>MMR Rise</code> playlist) + TEDxBUET / TEDxNSU talks here.</td></tr>
            <tr><td><strong>3. PMO, Strategy &amp; Project Mastery</strong></td><td>PMP/PgMP/PfMP insights, portfolio governance, organizational transformation, and the 2019 CKH video.</td></tr>
            <tr><td><strong>4. 60-Second Leadership Shorts</strong></td><td>Vertical Shorts clipped from podcasts, corporate workshops, and weekly 1-minute coaching reflections.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="footer">
      <span>Coach MMR &bull; youtube.com/@CoachMMR &bull; Aligned with MMR Rise (mmrrise.com)</span>
      <span>Page 3 of 4</span>
    </div>
  </div>

  <!-- PAGE 4: VIDEO DESCRIPTION TEMPLATE + 30-DAY LAUNCH + STUDIO CHECKLIST -->
  <div class="page">
    <div class="page-body">
      <div class="section">
        <div class="sec-title">8. Default Video Upload Description &amp; Pinned Comment Template</div>
        <div class="note">Paste into <strong>YouTube Studio &rarr; Settings &rarr; Upload defaults &rarr; Description</strong> (and set default Category to <strong>Education</strong>) so every new video automatically drives leads to MMR Rise:</div>
        <div class="copy-box">[2-sentence summary of what leaders will learn in this video.]

Key Takeaways:
00:00 Introduction
01:15 [Core Insight 1]
04:00 [Core Insight 2]
07:30 Practical Action Step

---
Work with M Mukhlesur Rahman, PCC (Founder, MMR Rise):
&bull; Book a 20-Min Executive Consultation: https://mmrrise.com/booking
&bull; Executive Coaching, Corporate Training &amp; Advisory: https://mmrrise.com
&bull; Connect on LinkedIn: https://www.linkedin.com/in/coachmmr
&bull; Speaking &amp; Corporate Inquiries: mmr@mmrrise.com

#ExecutiveCoaching #Leadership #MMRRise #CoachMMR #CorporateLeadership</div>
      </div>

      <div class="section">
        <div class="sec-title">9. Fast 30-Day Authority Launch Plan (Zero Heavy Production Needed)</div>
        <table class="tbl">
          <thead><tr><th style="width:18%;">Week</th><th>High-Impact Content Action</th></tr></thead>
          <tbody>
            <tr><td><strong>Week 1 (Trailer)</strong></td><td>Record a clean 90-second <strong>Channel Trailer</strong> (<em>"Leadership Is a Practice &mdash; Who I Help &amp; How MMR Rise Works"</em>) and pin it for non-subscribers on the Home tab.</td></tr>
            <tr><td><strong>Week 2 (Shorts)</strong></td><td>Clip 4&ndash;6 high-value 45-second vertical <strong>Shorts</strong> from his 1h 07m <em>Dhaka Podcast</em> &amp; TEDx talks (instant discovery + populates the missing Shorts tab!).</td></tr>
            <tr><td><strong>Week 3&ndash;4 (Series)</strong></td><td>Publish 2 short 5&ndash;8 min flagship videos (e.g., <em>"Escaping the Hero Trap"</em> &amp; <em>"Leading Yourself Before Leading Others"</em>) using the reusable Navy/Light Thumbnail Template.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="section">
        <div class="sec-title">10. 15-Minute YouTube Studio Implementation Checklist</div>
        <table class="tbl">
          <thead><tr><th style="width:10%;">Step</th><th style="width:34%;">YouTube Studio Path</th><th>Action / File</th></tr></thead>
          <tbody>
            <tr><td><strong>1</strong></td><td>Customization &rarr; Profile / Banner</td><td>Upload <code>Coach-MMR-YouTube-Banner-Navy.png</code> (or Light / Charcoal). Keep current headshot!</td></tr>
            <tr><td><strong>2</strong></td><td>Customization &rarr; Video Watermark</td><td>Upload <code>MMR-Rise-YouTube-Watermark-150x150.png</code> &rarr; select <strong>Entire video</strong>.</td></tr>
            <tr><td><strong>3</strong></td><td>Customization &rarr; Basic Info</td><td>Update Name to <code>M Mukhlesur Rahman, PCC | MMR Rise</code>, paste About (Sec 6), add 4 Links (Sec 4), verify <code>mmr@mmrrise.com</code>.</td></tr>
            <tr><td><strong>4</strong></td><td>Settings &rarr; Channel &amp; Upload Defaults</td><td>Paste Channel Keywords (Sec 5), set default Category = <strong>Education</strong>, paste Default Description (Sec 8).</td></tr>
            <tr><td><strong>5</strong></td><td>Content &rarr; Playlists</td><td>Set 7 personal bookmark playlists to <strong>Private</strong> &amp; create the 4 branded MMR Rise playlists (Sec 7).</td></tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="footer">
      <span>Coach MMR &bull; https://youtube.com/@CoachMMR &bull; https://mmrrise.com</span>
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

    p_navy = BASE_DIR / "Coach-MMR-YouTube-Banner-Navy.png"
    p_light = BASE_DIR / "Coach-MMR-YouTube-Banner-Light.png"
    p_char = BASE_DIR / "Coach-MMR-YouTube-Banner-Charcoal.png"
    p_wm = BASE_DIR / "MMR-Rise-YouTube-Watermark-150x150.png"
    p_th_navy = BASE_DIR / "Coach-MMR-YouTube-Thumbnail-Navy.png"
    p_th_light = BASE_DIR / "Coach-MMR-YouTube-Thumbnail-Light.png"

    render_png(make_youtube_banner_html(font_css, logo_white, icon_white, "navy"), p_navy, 2560, 1440)
    render_png(make_youtube_banner_html(font_css, logo_color, icon_navy, "light"), p_light, 2560, 1440)
    render_png(make_youtube_banner_html(font_css, logo_white, icon_white, "charcoal"), p_char, 2560, 1440)
    render_png(make_watermark_html(icon_white), p_wm, 150, 150, transparent=True)
    render_png(make_thumbnail_html(font_css, logo_white, icon_white, dark=True), p_th_navy, 1280, 720)
    render_png(make_thumbnail_html(font_css, logo_color, icon_navy, dark=False), p_th_light, 1280, 720)

    # Create clean desktop-band previews (2560x424 crop via PIL if available, else full PNG with CSS object-fit)
    crop_uris = {}
    try:
        from PIL import Image
        import io
        for key, p in (("navy", p_navy), ("light", p_light), ("char", p_char)):
            im = Image.open(p)
            band = im.crop((0, 508, 2560, 932))
            buf = io.BytesIO()
            band.save(buf, format="PNG")
            crop_uris[key] = f"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode('ascii')}"
    except Exception:
        crop_uris = {
            "navy": b64_file(p_navy, "image/png"),
            "light": b64_file(p_light, "image/png"),
            "char": b64_file(p_char, "image/png"),
        }

    out_pdf = BASE_DIR / "Coach-MMR-YouTube-Optimization-Guide.pdf"
    pdf_html = make_pdf_html(
        font_css=font_css,
        logo_white=logo_white,
        banner_navy_crop_uri=crop_uris["navy"],
        banner_light_crop_uri=crop_uris["light"],
        banner_char_crop_uri=crop_uris["char"],
        watermark_uri=b64_file(p_wm, "image/png"),
        thumb_navy_uri=b64_file(p_th_navy, "image/png"),
        thumb_light_uri=b64_file(p_th_light, "image/png"),
    )
    render_pdf(pdf_html, out_pdf)
    print("YOUTUBE_KIT_OK:", out_pdf)


if __name__ == "__main__":
    main()
