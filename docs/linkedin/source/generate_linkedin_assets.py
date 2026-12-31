#!/usr/bin/env python3
"""
MMR Rise — Executive LinkedIn Company Page Assets Generator
Generates:
  - Profile Images (800 x 800 px @2x for 400x400 LinkedIn Company Logo):
      1. MMR-Rise-LinkedIn-Profile-Light.png (Crisp White + Official Logo)
      2. MMR-Rise-LinkedIn-Profile-Navy.png  (Deep Navy #0A1931 + White Logo)
  - Company Page Cover Banners (2256 x 382 px @2x for 1128x191 LinkedIn Cover):
      1. MMR-Rise-LinkedIn-Banner-Navy.png   (Executive Deep Navy, restrained gold hairline)
      2. MMR-Rise-LinkedIn-Banner-Light.png  (Minimalist Crisp White/Slate, restrained navy & gold)
  Note: Left ~24% of banner is kept clear for LinkedIn's overlapping profile logo.
"""

import base64
import subprocess
import tempfile
from pathlib import Path

BASE_DIR = Path("/home/sojib/mmr/mmr-rise/docs/linkedin")
SOURCE_DIR = BASE_DIR / "source"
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


def render_png(html: str, out_path: Path, width: int, height: int) -> None:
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
            f"--screenshot={out_path}",
            tmp_html.as_uri(),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        tmp_html.unlink(missing_ok=True)


def make_profile_html(font_css: str, logo_uri: str, dark: bool) -> str:
    bg = "linear-gradient(155deg, #0A1931 0%, #0E2242 100%)" if dark else "#FFFFFF"
    frame_border = "1px solid rgba(255,255,255,0.08)" if dark else "1px solid #E2E8F0"
    accent = "#D98A1C"
    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
{font_css}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 800px; height: 800px; overflow: hidden;
  background: {bg};
  display: flex; align-items: center; justify-content: center;
  position: relative;
}}
.frame {{
  width: 736px; height: 736px;
  border: {frame_border};
  border-radius: 28px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  position: relative;
}}
.logo {{
  width: 500px; height: auto; display: block;
}}
.accent-line {{
  position: absolute; bottom: 52px;
  width: 108px; height: 4px; border-radius: 2px;
  background: {accent};
  opacity: 0.9;
}}
</style></head>
<body>
  <div class="frame">
    <img class="logo" src="{logo_uri}" alt="MMR Rise" />
    <div class="accent-line"></div>
  </div>
</body></html>"""


def make_banner_html(font_css: str, icon_uri: str, dark: bool) -> str:
    if dark:
        bg = "linear-gradient(115deg, #081529 0%, #0B1D38 58%, #10284A 100%)"
        grid_col = "rgba(255, 255, 255, 0.032)"
        eyebrow_col = "#94A3B8"
        title_col = "#FFFFFF"
        sub_col = "#CBD5E1"
        divider_col = "rgba(255, 255, 255, 0.16)"
        wm_opacity = "0.06"
        top_bar = "#D98A1C"
    else:
        bg = "linear-gradient(115deg, #F8FAFC 0%, #FFFFFF 55%, #F1F5F9 100%)"
        grid_col = "rgba(10, 25, 49, 0.032)"
        eyebrow_col = "#64748B"
        title_col = "#0A1931"
        sub_col = "#334155"
        divider_col = "rgba(10, 25, 49, 0.14)"
        wm_opacity = "0.05"
        top_bar = "#0A1931"

    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
{font_css}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{
  width: 2256px; height: 382px; overflow: hidden;
  background: {bg};
  font-family: 'Inter', sans-serif;
  position: relative;
}}
.grid-bg {{
  position: absolute; inset: 0;
  background-image:
    linear-gradient(to right, {grid_col} 1px, transparent 1px),
    linear-gradient(to bottom, {grid_col} 1px, transparent 1px);
  background-size: 64px 64px;
}}
.top-accent {{
  position: absolute; top: 0; left: 0; right: 0; height: 5px;
  background: {top_bar};
}}
.watermark {{
  position: absolute; right: 64px; top: 50%; transform: translateY(-50%);
  width: 290px; height: auto; opacity: {wm_opacity};
  pointer-events: none;
}}
.content {{
  position: relative; z-index: 2;
  height: 100%;
  /* Left 520px kept clean for LinkedIn's overlapping company profile square */
  padding: 0 110px 0 540px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}}
.eyebrow-row {{
  display: flex; align-items: center; gap: 18px;
  margin-bottom: 16px;
}}
.gold-tick {{
  width: 44px; height: 3px; border-radius: 2px; background: #D98A1C; flex-shrink: 0;
}}
.eyebrow {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 18px; font-weight: 700; letter-spacing: 3.4px;
  text-transform: uppercase; color: {eyebrow_col};
}}
.headline {{
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 46px; font-weight: 800; letter-spacing: -0.8px;
  color: {title_col}; line-height: 1.15;
  margin-bottom: 18px;
}}
.subrow {{
  display: flex; align-items: center; gap: 18px;
  font-size: 20px; font-weight: 500; color: {sub_col};
}}
.sep {{
  width: 1px; height: 18px; background: {divider_col};
}}
.domain {{
  color: #D98A1C; font-weight: 700; letter-spacing: 0.3px;
}}
</style></head>
<body>
  <div class="grid-bg"></div>
  <div class="top-accent"></div>
  <img class="watermark" src="{icon_uri}" alt="" />
  <div class="content">
    <div class="eyebrow-row">
      <div class="gold-tick"></div>
      <div class="eyebrow">Executive Advisory &bull; Leadership Coaching &bull; Transformation</div>
    </div>
    <div class="headline">Unlocking Potential. Elevating Organizations.</div>
    <div class="subrow">
      <span>Strategic Consulting</span><span class="sep"></span>
      <span>PMO &amp; Agile Delivery</span><span class="sep"></span>
      <span>C-Suite Coaching</span><span class="sep"></span>
      <span class="domain">mmrrise.com</span>
    </div>
  </div>
</body></html>"""


def main() -> None:
    font_css = build_font_css()
    logo_color = b64_file(ASSETS_DIR / "mmr-rise-logo-color.png", "image/png")
    logo_white = b64_file(ASSETS_DIR / "mmr-rise-logo-white.png", "image/png")
    icon_white = b64_file(ASSETS_DIR / "mmr-rise-icon-white.png", "image/png")
    icon_navy = b64_file(ASSETS_DIR / "mmr-rise-icon-navy.png", "image/png")

    outputs = [
        (BASE_DIR / "MMR-Rise-LinkedIn-Profile-Light.png", make_profile_html(font_css, logo_color, dark=False), 800, 800),
        (BASE_DIR / "MMR-Rise-LinkedIn-Profile-Navy.png", make_profile_html(font_css, logo_white, dark=True), 800, 800),
        (BASE_DIR / "MMR-Rise-LinkedIn-Banner-Navy.png", make_banner_html(font_css, icon_white, dark=True), 2256, 382),
        (BASE_DIR / "MMR-Rise-LinkedIn-Banner-Light.png", make_banner_html(font_css, icon_navy, dark=False), 2256, 382),
    ]
    for path, html, w, h in outputs:
        render_png(html, path, w, h)
        print(f"GENERATED: {path} ({w}x{h})")


if __name__ == "__main__":
    main()
