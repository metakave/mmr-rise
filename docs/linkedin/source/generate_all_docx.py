#!/usr/bin/env python3
"""
Pure-stdlib Python OOXML (.docx) Executive Document Generator
Creates clean, editable Microsoft Word / Google Docs (.docx) versions of:
  1. /home/sojib/mmr/mmr-rise/docs/linkedin/MMR-Rise-LinkedIn-Optimization-Guide.docx
  2. /home/sojib/mmr/mmr-rise/docs/linkedin-personal/Coach-MMR-LinkedIn-Personal-Profile-Guide.docx
  3. /home/sojib/mmr/mmr-rise/docs/youtube/Coach-MMR-YouTube-Optimization-Guide.docx
"""

import struct
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

DOC1_DIR = Path("/home/sojib/mmr/mmr-rise/docs/linkedin")
DOC2_DIR = Path("/home/sojib/mmr/mmr-rise/docs/linkedin-personal")
DOC3_DIR = Path("/home/sojib/mmr/mmr-rise/docs/youtube")

EMU_PER_INCH = 914400
CONTENT_WIDTH_DXA = 9640  # ~6.7 inches (A4 with 0.8in margins)


def png_dimensions(path: Path) -> tuple[int, int]:
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        return 800, 400
    w, h = struct.unpack(">II", data[16:24])
    return w, h


class DocxBuilder:
    def __init__(self) -> None:
        self.blocks: list[str] = []
        self.images: list[tuple[str, bytes]] = []  # (rId, png_bytes)
        self._img_seq = 0

    def _run(self, text: str, bold: bool = False, italic: bool = False, size_pt: float = 10.0, color: str = "0F172A", font: str = "Calibri") -> str:
        sz = int(round(size_pt * 2))
        b_xml = "<w:b/>" if bold else ""
        i_xml = "<w:i/>" if italic else ""
        rpr = (
            f'<w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}"/>'
            f'{b_xml}{i_xml}<w:color w:val="{color}"/><w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/></w:rPr>'
        )
        lines = text.split("\n")
        parts = []
        for idx, line in enumerate(lines):
            if idx > 0:
                parts.append("<w:br/>")
            parts.append(f'<w:t xml:space="preserve">{escape(line)}</w:t>')
        return f"<w:r>{rpr}{''.join(parts)}</w:r>"

    def add_title(self, title: str, subtitle: str = "") -> None:
        self.blocks.append(
            f'<w:p><w:pPr><w:spacing w:before="0" w:after="60"/>'
            f'<w:pBdr><w:bottom w:val="single" w:sz="16" w:space="4" w:color="D98A1C"/></w:pBdr></w:pPr>'
            f'{self._run(title, bold=True, size_pt=17, color="0A1931")}</w:p>'
        )
        if subtitle:
            self.blocks.append(
                f'<w:p><w:pPr><w:spacing w:before="20" w:after="140"/></w:pPr>'
                f'{self._run(subtitle, size_pt=9.5, color="475569")}</w:p>'
            )

    def add_heading(self, text: str) -> None:
        self.blocks.append(
            f'<w:p><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/>'
            f'<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>'
            f'<w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="D98A1C"/></w:pBdr></w:pPr>'
            f'{self._run(text, bold=True, size_pt=11.5, color="0A1931")}</w:p>'
        )

    def add_sublabel(self, text: str, tag: str = "") -> None:
        runs = self._run(text, bold=True, size_pt=9.5, color="0A1931")
        if tag:
            runs += self._run(f"  [{tag}]", bold=True, size_pt=8.5, color="B45309")
        self.blocks.append(f'<w:p><w:pPr><w:keepNext/><w:spacing w:before="100" w:after="40"/></w:pPr>{runs}</w:p>')

    def add_note(self, text: str) -> None:
        self.blocks.append(
            f'<w:p><w:pPr><w:spacing w:before="20" w:after="70"/></w:pPr>'
            f'{self._run(text, italic=True, size_pt=9.0, color="64748B")}</w:p>'
        )

    def add_copy_box(self, paragraphs: list[str]) -> None:
        inner = []
        for idx, p in enumerate(paragraphs):
            after = "80" if idx < len(paragraphs) - 1 else "0"
            inner.append(
                f'<w:p><w:pPr><w:spacing w:before="0" w:after="{after}" w:line="276" w:lineRule="auto"/></w:pPr>'
                f'{self._run(p, size_pt=9.5, color="1E293B")}</w:p>'
            )
        self.blocks.append(
            f'<w:tbl><w:tblPr><w:tblW w:w="{CONTENT_WIDTH_DXA}" w:type="dxa"/>'
            f'<w:tblBorders>'
            f'<w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'</w:tblBorders></w:tblPr>'
            f'<w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr>'
            f'<w:tcW w:w="{CONTENT_WIDTH_DXA}" w:type="dxa"/>'
            f'<w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>'
            f'<w:tcMar><w:top w:w="120" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/>'
            f'<w:left w:w="160" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tcMar>'
            f'</w:tcPr>{"".join(inner)}</w:tc></w:tr></w:tbl>'
            f'<w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>'
        )

    def add_table(self, headers: list[str], rows: list[list[str]], col_widths: list[int]) -> None:
        total_w = sum(col_widths)
        grid = "".join(f'<w:gridCol w:w="{w}"/>' for w in col_widths)
        trs = []

        # Header row
        h_cells = []
        for h, w in zip(headers, col_widths):
            h_cells.append(
                f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>'
                f'<w:shd w:val="clear" w:color="auto" w:fill="0A1931"/>'
                f'<w:tcMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/>'
                f'<w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar>'
                f'</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>'
                f'{self._run(h, bold=True, size_pt=9.0, color="FFFFFF")}</w:p></w:tc>'
            )
        trs.append(f'<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>{"".join(h_cells)}</w:tr>')

        # Data rows
        for r_idx, row in enumerate(rows):
            fill = "F8FAFC" if r_idx % 2 == 1 else "FFFFFF"
            d_cells = []
            for c_idx, (val, w) in enumerate(zip(row, col_widths)):
                d_cells.append(
                    f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>'
                    f'<w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>'
                    f'<w:tcMar><w:top w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/>'
                    f'<w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar>'
                    f'</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="252" w:lineRule="auto"/></w:pPr>'
                    f'{self._run(val, bold=(c_idx == 0), size_pt=9.0, color="1E293B")}</w:p></w:tc>'
                )
            trs.append(f'<w:tr><w:trPr><w:cantSplit/></w:trPr>{"".join(d_cells)}</w:tr>')

        self.blocks.append(
            f'<w:tbl><w:tblPr><w:tblW w:w="{total_w}" w:type="dxa"/>'
            f'<w:tblBorders>'
            f'<w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>'
            f'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
            f'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
            f'</w:tblBorders></w:tblPr><w:tblGrid>{grid}</w:tblGrid>{"".join(trs)}</w:tbl>'
            f'<w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>'
        )

    def add_image(self, path: Path, width_in: float = 6.3, caption: str = "") -> None:
        self._img_seq += 1
        rid = f"rIdImg{self._img_seq}"
        self.images.append((rid, path.read_bytes()))
        pw, ph = png_dimensions(path)
        cx = int(round(width_in * EMU_PER_INCH))
        cy = int(round(cx * (ph / max(pw, 1))))
        docpr_id = 100 + self._img_seq
        drawing = (
            f'<w:p><w:pPr><w:spacing w:before="60" w:after="40"/></w:pPr><w:r><w:drawing>'
            f'<wp:inline distT="0" distB="0" distL="0" distR="0">'
            f'<wp:extent cx="{cx}" cy="{cy}"/>'
            f'<wp:docPr id="{docpr_id}" name="Image{self._img_seq}"/>'
            f'<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
            f'<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:nvPicPr><pic:cNvPr id="{docpr_id}" name="{escape(path.name)}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
            f'</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'
        )
        self.blocks.append(drawing)
        if caption:
            self.add_note(caption)

    def save(self, out_path: Path) -> None:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        content_types = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Default Extension="png" ContentType="image/png"/>'
            '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            '</Types>'
        )
        root_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            '</Relationships>'
        )
        doc_rels_items = [
            f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/{rid}.png"/>'
            for rid, _ in self.images
        ]
        doc_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            f'{"".join(doc_rels_items)}</Relationships>'
        )
        document_xml = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">'
            f'<w:body>{"".join(self.blocks)}'
            '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>'
            '<w:pgMar w:top="1008" w:right="1130" w:bottom="1008" w:left="1130" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>'
            '</w:body></w:document>'
        )
        with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("[Content_Types].xml", content_types)
            zf.writestr("_rels/.rels", root_rels)
            zf.writestr("word/_rels/document.xml.rels", doc_rels)
            zf.writestr("word/document.xml", document_xml)
            for rid, png_bytes in self.images:
                zf.writestr(f"word/media/{rid}.png", png_bytes)


def generate_doc1() -> Path:
    d = DocxBuilder()
    d.add_title(
        "MMR Rise — LinkedIn Company Page Optimization Guide",
        "Executive Brand Assets, Copy-Paste About Content & Admin Checklist (linkedin.com/company/mmrrise)",
    )
    d.add_heading("1. Recommended Visual Assets (Restrained Executive Palette)")
    d.add_note("Recommended Pairing: Executive Navy Banner (2256 x 382 px) + Crisp White Profile Logo (800 x 800 px). Left zone stays clear of LinkedIn's profile overlap.")
    d.add_image(DOC1_DIR / "MMR-Rise-LinkedIn-Banner-Navy.png", width_in=6.4, caption="Recommended Company Cover Banner: MMR-Rise-LinkedIn-Banner-Navy.png")
    d.add_image(DOC1_DIR / "MMR-Rise-LinkedIn-Banner-Light.png", width_in=6.4, caption="Alternative Minimalist Light Banner: MMR-Rise-LinkedIn-Banner-Light.png")
    d.add_image(DOC1_DIR / "MMR-Rise-LinkedIn-Profile-Light.png", width_in=1.6, caption="Recommended Profile Image (800x800): MMR-Rise-LinkedIn-Profile-Light.png (Navy variant also available)")

    d.add_heading("2. Page Tagline (Copy & Paste into LinkedIn Admin -> Page Info)")
    d.add_note('Replaces generic "Unlocking Potential" (88 characters — fits LinkedIn 120-char limit):')
    d.add_copy_box(["Unlocking Potential. Elevating Organizations. | Executive Coaching, PMO & Strategic Consulting"])

    d.add_heading("3. Specialties (16 High-Intent Keywords for LinkedIn Search)")
    d.add_copy_box([
        "Executive Coaching, Management Consulting, Project Portfolio Management, PMO Advisory, "
        "Program Management, Leadership Development, Organizational Transformation, Corporate Training, "
        "Agile Transformation, Strategic Planning, C-Suite Coaching, Change Management, OKR Implementation, "
        "Keynote Speaking, Mentoring Program, Sustainability"
    ])

    d.add_heading("4. About Overview Description (Copy & Paste into LinkedIn Overview)")
    d.add_copy_box([
        "MMR Rise is an executive advisory, leadership coaching, and management consulting firm dedicated to helping leaders and organizations achieve measurable, sustainable growth.",
        "Led by Mukhlesur Rahman (PMP®, PgMP®, PfMP®, ICF-PCC, DTM), we partner with C-suite executives, project leaders, and corporate teams across industries to turn strategic vision into disciplined execution.",
        "What We Deliver:\n"
        "• Executive & C-Suite Coaching — 1-on-1 leadership retainers, 360° feedback, and ICF-accredited coaching for senior decision-makers.\n"
        "• Strategic & PMO Consulting — Portfolio/Program governance, PMO setup, Agile transformation, and organizational restructuring.\n"
        "• Corporate Training & Capability Building — Customized workshops on Project Management, OKRs, Change Management, and High-Performance Teams.\n"
        "• Keynote Speaking & Leadership Summits — High-impact sessions on strategic execution, resilience, and future-ready leadership.",
        "Grounded in our proprietary R.I.S.E. Transformation Framework, we believe organizations grow best when people grow with them.",
        "Connect With Us:\n"
        "• Website: https://mmrrise.com\n"
        "• Book a 20-Min Executive Consultation: https://mmrrise.com/booking\n"
        "• Email: mmr@mmrrise.com",
    ])

    d.add_heading("5. LinkedIn Page Admin Checklist (Action Items)")
    d.add_table(
        ["Setting / Field", "Current Issue", "Recommended Update"],
        [
            ["Website URL", "Missing on About page", "Add https://mmrrise.com in Admin -> Edit page -> Page info -> Website."],
            ["Headquarters / Locations", 'Only "Dhaka, Dhaka"', "Add full office address: Gulshan-2, Dhaka-1212, Bangladesh under Locations."],
            ["Custom CTA Button", "Verify destination URL", 'Point "Request services" / "Visit website" button to https://mmrrise.com/booking.'],
            ["Profile & Cover Files", "Plain white / cut banner", "Upload MMR-Rise-LinkedIn-Profile-Light.png & MMR-Rise-LinkedIn-Banner-Navy.png."],
        ],
        [2200, 2200, 5240],
    )
    out = DOC1_DIR / "MMR-Rise-LinkedIn-Optimization-Guide.docx"
    d.save(out)
    return out


def generate_doc2() -> Path:
    d = DocxBuilder()
    d.add_title(
        "M Mukhlesur Rahman, PCC — Personal LinkedIn Profile Guide",
        "Executive Personal Branding Aligned with MMR Rise • Live Audit (linkedin.com/in/coachmmr) & Copy-Paste Playbook",
    )
    d.add_heading("1. Personal Profile Banner Designs (3168 x 792 px • Zero Excessive Color)")
    d.add_note("Exact LinkedIn Personal Cover ratio (1584x396 @2x). Left 26% is kept completely clear so the circular headshot never overlaps text on desktop or mobile.")
    d.add_image(DOC2_DIR / "Coach-MMR-LinkedIn-Banner-Navy.png", width_in=6.4, caption="Option A — Executive Navy (Recommended): Coach-MMR-LinkedIn-Banner-Navy.png")
    d.add_image(DOC2_DIR / "Coach-MMR-LinkedIn-Banner-Light.png", width_in=6.4, caption="Option B — Minimalist Light: Coach-MMR-LinkedIn-Banner-Light.png")
    d.add_image(DOC2_DIR / "Coach-MMR-LinkedIn-Banner-Charcoal.png", width_in=6.4, caption="Option C — Boardroom Charcoal: Coach-MMR-LinkedIn-Banner-Charcoal.png")

    d.add_heading("2. Live Audit Findings from linkedin.com/in/coachmmr (6 Gaps to Fix)")
    d.add_table(
        ["Profile Section", "Priority", "What Is Currently Wrong / Outdated", "Recommended Executive Fix"],
        [
            ["Cover Banner", "High", 'TEDx stage photo shows "Deputy Director, Banglalink Digital" (ended Oct 2026); cuts off TEDx logo; zero MMR Rise identity.', "Upload Coach-MMR-LinkedIn-Banner-Navy.png (or Light/Charcoal) to reflect MMR Rise & verified credentials."],
            ["Headline", "High", "Mixes | and capital I separators, has a double space, ends with stray trailing I, and buries MMR Rise at the end.", "Lead with Founder & Executive Coach (ICF-PCC) at MMR Rise + clean | separators + PMP/PgMP/PfMP & Corporate Trainer."],
            ["Website & Contact Info", "High", "mmrrise.com is missing! Company website links only to Enablers Nest & LinkedIn company URL.", "Add https://mmrrise.com in Contact Info and enable LinkedIn Premium top custom link to https://mmrrise.com/booking."],
            ["Email Consistency", "Medium", "Contact Info lists mmr@mmrrise.com, while About, Services & Experience say contact@mmrrise.com.", "Unify all sections to mmr@mmrrise.com (verified active Zoho inbox) + https://mmrrise.com/booking."],
            ["Featured Section", "Medium", "Card 1 points to external Calendly instead of MMR Rise booking portal; no Featured card for mmrrise.com.", "Point Card 1 to https://mmrrise.com/booking and add Card 2 for https://mmrrise.com (keep ICF-PCC & CEO recommendations)."],
            ["Profile Photo", "Strong", "Current portrait (sage/mint blazer) is warm, clear, and approachable — keep as-is!", "Optional future refresh: studio portrait in navy blazer/white shirt for tighter visual match with MMR Rise."],
        ],
        [1700, 940, 3400, 3600],
    )

    d.add_heading("3. Headline Options (Copy-Paste • Clean Formatting, Under 220 Characters)")
    d.add_sublabel("Option A — Balanced Founder + Authority", "RECOMMENDED")
    d.add_copy_box(["Founder & Executive Coach (ICF-PCC) at MMR Rise | Corporate Trainer | PMP® · PgMP® · PfMP® · DTM | Board & CXO Advisor | Partner, Enablers Nest | INSEAD · Cornell SELP"])
    d.add_sublabel("Option B — Client-Outcome Focused (Best for Lead Generation)")
    d.add_copy_box(["Founder, MMR Rise | Executive Coach (ICF-PCC) Helping CXOs & Organizations Turn Strategy into Execution | Trainer & Board Advisor | PMP® · PgMP® · PfMP®"])
    d.add_sublabel("Option C — Concise Boardroom / CEO Track")
    d.add_copy_box(["Founder & Coach, MMR Rise | ICF-PCC Executive Coach | Board & CXO Advisor | 20+ Yrs Telecom & Corporate Leadership | INSEAD · Cornell SELP"])

    d.add_heading("4. Premium Custom Link & Contact Info Setup")
    d.add_table(
        ["LinkedIn Setting", "Exact Value to Enter"],
        [
            ["Top Intro -> Custom Link (Premium)", "Link text: Book a 20-Min Session (MMR Rise)  |  URL: https://mmrrise.com/booking"],
            ["Contact Info -> Website 1", "URL: https://mmrrise.com  |  Type: Company"],
            ["Contact Info -> Website 2", "URL: https://www.enablersnest.com  |  Type: Company"],
            ["Contact Info -> Email", "mmr@mmrrise.com (synced with active Zoho Mail)"],
        ],
        [3000, 6640],
    )

    d.add_heading('5. Upgraded "About" Section (Preserves Authentic Voice + Integrates MMR Rise)')
    d.add_copy_box([
        "Leadership is a practice. I founded MMR Rise (https://mmrrise.com) to help leaders and organizations turn strategic ambition into disciplined, sustainable execution — through executive coaching, corporate training, advisory, and keynote speaking.",
        "This practice builds on executive coaching and mentoring I have done independently since 2016, backed by 20+ years in telecom, technology, and corporate leadership. My career spans technical sales at ZTE and Huawei, Country Representative & General Manager for NEC Corporation in Bangladesh (full P&L), and nearly 12 years at Banglalink leading Wholesale Business, Regulatory Operations, Corporate Communications & Sustainability, and Stakeholder Relations.",
        "Credentials & Continuous Learning:\n"
        "• ICF Professional Certified Coach (PCC) & Distinguished Toastmaster (DTM)\n"
        "• PMI Triple-Credentialed: PMP®, PgMP®, and PfMP®\n"
        "• INSEAD Leadership Development Programme & Cornell University SELP (CEO Track)",
        "How We Partner Through MMR Rise:\n"
        "• Executive & CXO Coaching — 1-on-1 and leadership team coaching (ICF-PCC) for CXOs, founders, and senior leaders.\n"
        "• Corporate Training — Leadership, negotiation, sales, and project/program/portfolio management (PMP, PgMP, PfMP cohorts).\n"
        "• Strategic & Board Consulting — Organization transformation, PMO governance, stakeholder & government relations, public policy, sustainability, board advisory, and interim CXO roles.\n"
        "• Keynote Speaking — Leadership summits, corporate transformation, and high-trust culture.\n"
        "• Tech & Trade Facilitation — Market-entry advisory for technology companies entering Bangladesh, alongside corporate trade supplies.",
        "I am also a Partner at Enablers Nest, serve on the Steering Committee of Good Neighbors Bangladesh, and remain open to independent board and CEO advisory mandates.",
        "Let's Connect:\n"
        "• Book a 20-Min Executive Session: https://mmrrise.com/booking\n"
        "• Explore MMR Rise: https://mmrrise.com\n"
        "• Direct Email: mmr@mmrrise.com",
    ])

    d.add_heading('6. Upgraded "Services" Description')
    d.add_note("Keep all 9 existing service tags and update the overview text:")
    d.add_copy_box([
        "Founder of MMR Rise & ICF-PCC Executive Coach with 20+ years of corporate and telecom leadership (NEC, Banglalink). Offering executive coaching, corporate leadership & PMP/PgMP/PfMP training, organizational consulting, and keynote speaking for leaders and enterprises (remote globally or in-person in Dhaka).",
        "Book a 20-minute consultation at https://mmrrise.com/booking or email mmr@mmrrise.com",
    ])

    d.add_heading("7. Featured Section Optimization (Drive Traffic Directly to MMR Rise)")
    d.add_table(
        ["Order", "Featured Item", "Action & Recommended Copy"],
        [
            ["Slot 1", "Book a 20-Min Consultation (mmrrise.com/booking)", 'Replace old Calendly link with https://mmrrise.com/booking. Title: "Book a 20-Min Executive Consultation — MMR Rise".'],
            ["Slot 2", "MMR Rise Official Platform (mmrrise.com)", 'Add new link to https://mmrrise.com. Title: "MMR Rise — Executive Coaching, Consulting & Training".'],
            ["Slot 3", "ICF-PCC Credential", "Keep existing Featured certification (strongest third-party trust signal for coaching buyers)."],
            ["Slot 4", "CEO Recommendations", "Keep existing featured recommendations (Sohael Reza, Kazi Reshad Islam)."],
        ],
        [1100, 2900, 5640],
    )

    d.add_heading('8. Upgraded "Founder & Coach — MMR Rise" Experience Copy')
    d.add_copy_box([
        "Founder & Principal Executive Coach at MMR Rise (https://mmrrise.com) — an executive advisory, coaching, training, and consulting firm helping leaders and organizations grow with clarity and disciplined execution.",
        "• Executive & Leadership Coaching: 1-on-1 and group coaching retainers (3 months to 2 years) grounded in ICF-PCC standards.\n"
        "• Corporate Training & Cohorts: Leadership, management, negotiation, and PMP®/PgMP®/PfMP® cohorts in Dhaka, Chattogram, and globally online.\n"
        "• Strategic & Board Consulting: Organizational transformation, PMO setup, vision/mission/values alignment, stakeholder & government relations, public policy, sustainability, board advisory, and interim CXO leadership.\n"
        "• Keynote Speaking: Corporate summits and leadership offsites on transformation and self-leadership.\n"
        "• Tech & Trade Wings: Market-entry & business development advisory for global tech firms entering Bangladesh, plus corporate trade supply solutions.",
        "Book a 20-minute session: https://mmrrise.com/booking | Email: mmr@mmrrise.com",
    ])

    d.add_heading("9. 10-Minute Implementation Checklist")
    d.add_table(
        ["Step", "Action", "File / Link Needed"],
        [
            ["1", "Upload new Personal Cover Banner", "Coach-MMR-LinkedIn-Banner-Navy.png (or Light / Charcoal)"],
            ["2", "Replace Headline (fix I typos)", "Copy Option A from Section 3"],
            ["3", "Add Premium Top Custom Link & Website", "https://mmrrise.com/booking & https://mmrrise.com"],
            ["4", "Update About, Services & Experience", "Copy Sections 5, 6 & 8 (unifies email to mmr@mmrrise.com)"],
            ["5", "Update Featured Cards 1 & 2", "Link to mmrrise.com/booking & mmrrise.com"],
        ],
        [900, 3400, 5340],
    )
    out = DOC2_DIR / "Coach-MMR-LinkedIn-Personal-Profile-Guide.docx"
    d.save(out)
    return out


def generate_doc3() -> Path:
    d = DocxBuilder()
    d.add_title(
        "Coach MMR (youtube.com/@CoachMMR) — YouTube Brand & Growth Guide",
        "Executive Channel Art (2560x1440), Watermark, Thumbnail Templates, Live Audit & Studio Playbook",
    )
    d.add_heading("1. YouTube Channel Banner Designs (2560 x 1440 px • Safe-Zone Compliant)")
    d.add_note("Full image is 2560 x 1440 px; all typography and the MMR Rise badge live strictly inside YouTube's 1546 x 423 px center safe area so zero text is cropped on Mobile, Desktop, or TV.")
    d.add_image(DOC3_DIR / "Coach-MMR-YouTube-Banner-Navy.png", width_in=6.2, caption="Option A — Executive Navy (Recommended): Coach-MMR-YouTube-Banner-Navy.png")
    d.add_image(DOC3_DIR / "Coach-MMR-YouTube-Banner-Charcoal.png", width_in=6.2, caption="Option C — Boardroom Charcoal: Coach-MMR-YouTube-Banner-Charcoal.png (Light variant also available)")
    d.add_image(DOC3_DIR / "MMR-Rise-YouTube-Watermark-150x150.png", width_in=1.1, caption="Video Branding Watermark (150x150 Transparent PNG): MMR-Rise-YouTube-Watermark-150x150.png")

    d.add_heading("2. Reusable Executive Video Thumbnail Templates (1280 x 720 px • 16:9 HD)")
    d.add_image(DOC3_DIR / "Coach-MMR-YouTube-Thumbnail-Navy.png", width_in=5.2, caption="Dark Executive Template: Coach-MMR-YouTube-Thumbnail-Navy.png")
    d.add_image(DOC3_DIR / "Coach-MMR-YouTube-Thumbnail-Light.png", width_in=5.2, caption="Minimalist Light Template: Coach-MMR-YouTube-Thumbnail-Light.png")

    d.add_heading("3. Live Channel Audit Findings from youtube.com/@CoachMMR (8 Gaps to Fix)")
    d.add_table(
        ["Channel Area", "Priority", "Current State Found Live", "Executive Fix"],
        [
            ["Channel Banner", "High", "None uploaded. Blank white/mint background with zero brand message or credentials.", "Upload Coach-MMR-YouTube-Banner-Navy.png (or Charcoal/Light) in Studio -> Customization -> Branding."],
            ["About & Links", "High", "Completely empty description & 0 external links.", "Paste the About description (Section 6) & add 4 links (Booking, Website, LinkedIn Personal, MMR Rise Page)."],
            ["Channel Name", "High", "M Mukhlesur Rahman (Shohag) uses personal nickname; omits PCC & MMR Rise.", "Rename to M Mukhlesur Rahman, PCC | MMR Rise (or Coach MMR — Executive Leadership)."],
            ["Public Playlists", "High", "7 personal/3rd-party bookmark playlists (Simon, TM, FinTech, outdated COVID-19 cover) clutter Home tab.", "Set those 7 personal playlists to Private; create 4 clean branded MMR Rise series playlists (Section 7)."],
            ["Video Watermark", "Medium", "No branding watermark on video player.", "Upload MMR-Rise-YouTube-Watermark-150x150.png and set Display Time to Entire video."],
            ["Legacy Video (2019)", "Medium", "Project Management for CKH Network has raw frame thumbnail, empty description, category People & Blogs.", "Update category to Education, add clean description + booking CTA, and upload a custom thumbnail."],
            ["Channel Trailer & Shorts", "Medium", "No Channel Trailer set; 0 Shorts uploaded.", "Record a 60-90s welcome trailer & clip 6-8 vertical Shorts from his Dhaka Podcast & TEDx talks."],
            ["Profile Avatar", "Strong", "Clean circular studio headshot (sage blazer, charcoal backdrop) — warm & authoritative!", "Keep as-is! Human portrait performs much better than a logo on a personal coaching YouTube channel."],
        ],
        [1700, 940, 3400, 3600],
    )

    d.add_heading("4. Recommended Channel Name & External Links (YouTube Studio -> Basic Info)")
    d.add_note("Recommended Channel Name: M Mukhlesur Rahman, PCC | MMR Rise  |  Handle: keep @CoachMMR  |  Contact Email: verify mmr@mmrrise.com")
    d.add_table(
        ["Order", "Link Title (Shown on Channel Header)", "Exact URL"],
        [
            ["Link 1", "Book a 20-Min Executive Session", "https://mmrrise.com/booking"],
            ["Link 2", "MMR Rise Official Website", "https://mmrrise.com"],
            ["Link 3", "LinkedIn (Coach MMR)", "https://www.linkedin.com/in/coachmmr"],
            ["Link 4", "MMR Rise on LinkedIn", "https://www.linkedin.com/company/mmrrise"],
        ],
        [1100, 3600, 4940],
    )

    d.add_heading("5. Channel SEO Keywords (YouTube Studio -> Settings -> Channel -> Basic Info)")
    d.add_copy_box([
        "Coach MMR, M Mukhlesur Rahman, MMR Rise, Executive Coaching Bangladesh, ICF PCC Coach, "
        "Leadership Development, CXO Coaching, PMP PgMP PfMP Training, PMO Consulting, Organizational Transformation, "
        "Corporate Training Dhaka, TEDx Speaker Bangladesh, Strategic Leadership, Board Advisory"
    ])

    d.add_heading('6. Copy-Paste YouTube Channel "About / Description" (Studio -> Customization -> Basic Info)')
    d.add_copy_box([
        "Leadership is a practice. Welcome to the official channel of M Mukhlesur Rahman (ICF-PCC), Founder of MMR Rise — helping CXOs, managers, and organizations turn vision into disciplined execution.",
        "Backed by 20+ years of corporate and telecom leadership (ZTE, Huawei, Country GM at NEC Corporation, and nearly 12 years in senior leadership at Banglalink), I share practical, no-fluff lessons on executive leadership, coaching, strategy, and project governance.",
        "Credentials:\n"
        "• ICF Professional Certified Coach (PCC) & Distinguished Toastmaster (DTM)\n"
        "• PMI Triple-Credentialed: PMP®, PgMP®, and PfMP®\n"
        "• 2x TEDx Speaker (TEDxBUET & TEDxNorthSouthUniversity)\n"
        "• INSEAD Leadership Programme & Cornell University SELP (CEO Track)",
        "What You Will Learn Here:\n"
        "• Executive & CXO Leadership — Leading yourself before leading others, decision clarity, and boardroom presence\n"
        "• Coaching Over Directing — Building high-trust, strengths-based corporate teams\n"
        "• Project, Program & Portfolio Mastery — Real-world PMO, PMP, PgMP & PfMP insights\n"
        "• Talks, Podcasts & Reflections — Keynotes, TEDx moments, and candid leadership conversations (English & Bangla)",
        "Work With Me / MMR Rise:\n"
        "• Book a 20-Min Executive Consultation: https://mmrrise.com/booking\n"
        "• Official Website: https://mmrrise.com\n"
        "• LinkedIn: https://www.linkedin.com/in/coachmmr\n"
        "• Business & Speaking Inquiries: mmr@mmrrise.com",
    ])

    d.add_heading("7. Playlist Cleanup & Executive Home Tab Architecture")
    d.add_note("Change the 7 personal/3rd-party bookmark playlists (Simon, TM, FinTech, Public Speaking, Agile, Empowerer, Intelligent Disobedience) from Public -> Private, then organize around 4 branded playlists:")
    d.add_table(
        ["Branded Playlist Title", "Purpose & Content Inside"],
        [
            ["1. Executive Leadership & Coaching", "Core 5-12 min videos by Coach MMR on CXO mindset, delegation, self-leadership & coaching frameworks."],
            ["2. Keynotes, TEDx & Podcast Appearances", "Move the 1h 07m Dhaka Podcast episode (currently inside MMR Rise playlist) + TEDxBUET / TEDxNSU talks here."],
            ["3. PMO, Strategy & Project Mastery", "PMP/PgMP/PfMP insights, portfolio governance, organizational transformation, and the 2019 CKH video."],
            ["4. 60-Second Leadership Shorts", "Vertical Shorts clipped from podcasts, corporate workshops, and weekly 1-minute coaching reflections."],
        ],
        [3200, 6440],
    )

    d.add_heading("8. Default Video Upload Description Template (Settings -> Upload Defaults)")
    d.add_copy_box([
        "[2-sentence summary of what leaders will learn in this video.]",
        "Key Takeaways:\n00:00 Introduction\n01:15 [Core Insight 1]\n04:00 [Core Insight 2]\n07:30 Practical Action Step",
        "---\n"
        "Work with M Mukhlesur Rahman, PCC (Founder, MMR Rise):\n"
        "• Book a 20-Min Executive Consultation: https://mmrrise.com/booking\n"
        "• Executive Coaching, Corporate Training & Advisory: https://mmrrise.com\n"
        "• Connect on LinkedIn: https://www.linkedin.com/in/coachmmr\n"
        "• Speaking & Corporate Inquiries: mmr@mmrrise.com",
        "#ExecutiveCoaching #Leadership #MMRRise #CoachMMR #CorporateLeadership",
    ])

    d.add_heading("9. Fast 30-Day Authority Launch Plan & 15-Minute Studio Checklist")
    d.add_table(
        ["Week / Step", "Action", "Details / File"],
        [
            ["Week 1", "Record 90-second Channel Trailer", '"Leadership Is a Practice — Who I Help & How MMR Rise Works" (pin for non-subscribers).'],
            ["Week 2", "Clip 4-6 Vertical Shorts", "Clip from 1h 07m Dhaka Podcast & TEDx talks to activate the Shorts tab immediately."],
            ["Week 3-4", "Publish 2 Flagship Videos", "5-8 min talks using Navy/Light Thumbnail Template."],
            ["Studio Setup", "Upload Assets & Settings", "Banner (Coach-MMR-YouTube-Banner-Navy.png), Watermark (MMR-Rise-YouTube-Watermark-150x150.png), Channel Name, About, 4 Links, Keywords, Category = Education, Private personal playlists."],
        ],
        [1500, 2900, 5240],
    )
    out = DOC3_DIR / "Coach-MMR-YouTube-Optimization-Guide.docx"
    d.save(out)
    return out


def main() -> None:
    for fn in (generate_doc1, generate_doc2, generate_doc3):
        p = fn()
        print("DOCX_OK:", p, p.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
