# MMR Rise — Official Corporate Letterhead Stationery Suite

Harmonized with the **MMR Rise Business Visiting Cards Suite** (`docs/business-cards/`), sharing the exact same Midnight Navy, Electric Azure, and Rise Orange brand palette, typography (`Plus Jakarta Sans` + `Inter`), and official corporate contact details in a clean, pure-white edge executive layout (no edge-to-edge color bars, making it ideal for both offset presses and standard office printers).

---

## 1. Deliverable Inventory

| Purpose | File Path | Specification |
| --- | --- | --- |
| **Client Presentation Sheet** | `docs/MMR-Rise-Letterhead-Presentation.pdf` | 1-page A4 Landscape executive showcase (Blank Page 1, Sample Letter, Continuation Sheet + Print Specs) |
| **Press / Print-Ready PDF** | `docs/letterhead/print-ready/MMR-Rise-Letterhead-PrintReady-A4-3mmBleed.pdf` | 2 pages (Primary Page 1 + Continuation Page 2), A4 `210 × 297 mm` trim + `3 mm` bleed all sides (`230 × 317 mm` press sheet) with hairline crop marks & bleed guides |
| **Editable Word / Google Docs Template** | `docs/letterhead/editable/MMR-Rise-Letterhead-Editable.docx` | Native `.docx` with embedded Page 1 Primary Header/Footer (incl. QR code & gradient divider) + automatic Page 2+ Continuation Header/Footer (`Different First Page`) |
| **Digital Blank PDF (Exact A4 Trim)** | `docs/letterhead/digital/MMR-Rise-Letterhead-Blank-A4.pdf` | 2 pages (Page 1 + Continuation Page 2), exact `210 × 297 mm` A4 without crop marks |
| **Filled Sample Executive Letter PDF** | `docs/letterhead/digital/MMR-Rise-Letterhead-Sample-Letter.pdf` | 1 page A4 demonstrating recommended margins, subject banner, bullet styling, and Founder signature block |
| **High-Res 300 DPI PNGs** | `docs/letterhead/digital/MMR-Rise-Letterhead-Blank-Page1.png`<br>`docs/letterhead/digital/MMR-Rise-Letterhead-Continuation-Page2.png`<br>`docs/letterhead/digital/MMR-Rise-Letterhead-Sample-Letter.png` | `2479 × 3508 px` (300 DPI) crisp raster assets for Canva, PowerPoint, Google Docs background, or quick client preview |
| **Editable HTML & Generator Script** | `docs/letterhead/source/generate_letterhead.py`<br>`docs/letterhead/source/letterhead-blank.html`<br>`docs/letterhead/source/letterhead-sample.html` | Single-command reproducible generator for future text/contact updates |

---

## 2. Print House Production Specifications

Give `print-ready/MMR-Rise-Letterhead-PrintReady-A4-3mmBleed.pdf` directly to your offset or digital press:

- **Finished Trim Size:** Standard ISO A4 — `210 × 297 mm` (`8.27 × 11.69 in`)
- **Bleed Allowance:** `3 mm` safe press margin on all 4 sides with clean pure-white outer edges and hairline crop marks outside the bleed zone (zero edge-to-edge ink strips, so sheets also print effortlessly on standard non-borderless office laser/inkjet printers)
- **Recommended Paper Stock:**
  - **Premium Executive Option:** `100–120 GSM` Conqueror Laid (Brilliant White) or Premium Uncoated Cotton/Executive Bond
  - **Everyday Corporate Option:** `100 GSM` Smooth Uncoated Offset Paper (bright white)
  - **Important Note:** Always choose **uncoated, laser- & inkjet-safe stock** so office printers can overprint correspondence cleanly onto pre-printed sheets without toner flaking.
- **Printing Process:** 4-Color CMYK Offset Press (best for 500–2,000+ sheets) or High-Resolution Digital Laser Press (best for short runs of 50–300 sheets)
- **Vector Integrity:** All text, header/footer icons, dividers, hairline crop marks, and the footer QR code (`https://mmrrise.com`) are **100% pure vector** inside the PDF; the full-color brand logo is embedded at **800+ PPI** native resolution.

### Official Brand Color Reference (HEX → Approximate CMYK)

| Swatch | Role | HEX | Recommended CMYK |
| --- | --- | --- | --- |
| **Midnight Navy** | Primary executive anchor, right accent bar, headings | `#01133B` | `C100 M88 Y40 K65` |
| **Electric Azure** | Header divider accent, URL, credential highlight | `#026EDF` | `C92 M50 Y0 K0` |
| **Rise Orange** | Header divider lead, subject accent, bullets | `#F87707` | `C0 M62 Y99 K0` |
| **Burnt Amber** | High-contrast orange text on white paper | `#D7601A` | `C8 M72 Y98 K2` |
| **Hairline Slate** | Subtle footer/continuation dividers | `#DCE5F2` | `C12 M6 Y0 K0` |

---

## 3. Using the Editable Word / Google Docs Template

1. Open `docs/letterhead/editable/MMR-Rise-Letterhead-Editable.docx` in **Microsoft Word**, **LibreOffice Writer**, or upload to **Google Drive → Open with Google Docs**.
2. Replace `Ref`, `Date`, `To`, `Subject`, and the body paragraphs directly — the **Header and Footer stay locked** in place so the brand layout is never shifted.
3. If your letter spans 2 or more pages, **Page 2+ automatically switches** to the sleek **Continuation Sheet** header and footer.
4. Export directly as **PDF** (`File → Save As / Download → PDF`) for digital email correspondence, or print directly on plain A4 paper.
5. **Tip for Pre-Printed Paper:** If printing onto already pre-printed physical letterhead sheets from the print house, use a blank Word document with margins `Top: 48 mm`, `Bottom: 32 mm`, `Left: 20 mm`, `Right: 20 mm` (no header/footer).

---

## 4. Regenerating After Future Copy Updates

If any contact number, address, or tagline changes in the future, edit `docs/letterhead/source/generate_letterhead.py` and run:

```bash
python3 /home/sojib/mmr/mmr-rise/docs/letterhead/source/generate_letterhead.py
```

This rebuilds every PDF, 300 DPI PNG, the editable `.docx` template, and the top-level presentation sheet in under 10 seconds.
