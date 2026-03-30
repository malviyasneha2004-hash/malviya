from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from io import BytesIO
import os


def generate_certificate(
    author_name,
    paper_title,
    paper_id,
    conference_name,
    presentation_date,
    presentation_time,
    room_name,
):
    buffer = BytesIO()
    page_width, page_height = landscape(A4)
    c = canvas.Canvas(buffer, pagesize=landscape(A4))

    # ─── BACKGROUND ───
    c.setFillColor(colors.HexColor('#0A0E1A'))
    c.rect(0, 0, page_width, page_height, fill=1, stroke=0)

    # ─── BORDER OUTER ───
    c.setStrokeColor(colors.HexColor('#4FC3F7'))
    c.setLineWidth(3)
    c.rect(20, 20, page_width - 40, page_height - 40, fill=0, stroke=1)

    # ─── BORDER INNER ───
    c.setStrokeColor(colors.HexColor('#1565C0'))
    c.setLineWidth(1)
    c.rect(28, 28, page_width - 56, page_height - 56, fill=0, stroke=1)

    # ─── TOP DECORATIVE LINE ───
    c.setStrokeColor(colors.HexColor('#4FC3F7'))
    c.setLineWidth(2)
    c.line(60, page_height - 80, page_width - 60, page_height - 80)

    # ─── BOTTOM DECORATIVE LINE ───
    c.line(60, 80, page_width - 60, 80)

    # ─── CORNER DECORATIONS ───
    corner_size = 30
    c.setStrokeColor(colors.HexColor('#FFB74D'))
    c.setLineWidth(2)
    # Top left
    c.line(40, page_height - 40, 40 + corner_size, page_height - 40)
    c.line(40, page_height - 40, 40, page_height - 40 - corner_size)
    # Top right
    c.line(page_width - 40, page_height - 40, page_width - 40 - corner_size, page_height - 40)
    c.line(page_width - 40, page_height - 40, page_width - 40, page_height - 40 - corner_size)
    # Bottom left
    c.line(40, 40, 40 + corner_size, 40)
    c.line(40, 40, 40, 40 + corner_size)
    # Bottom right
    c.line(page_width - 40, 40, page_width - 40 - corner_size, 40)
    c.line(page_width - 40, 40, page_width - 40, 40 + corner_size)

    # ─── EMOJI / ICON ───
    c.setFont("Helvetica-Bold", 40)
    c.setFillColor(colors.HexColor('#FFB74D'))
    c.drawCentredString(page_width / 2, page_height - 100, "🎓")

    # ─── CONFERENCE NAME ───
    c.setFont("Helvetica-Bold", 18)
    c.setFillColor(colors.HexColor('#4FC3F7'))
    c.drawCentredString(page_width / 2, page_height - 130, conference_name.upper())

    # ─── CERTIFICATE OF PRESENTATION ───
    c.setFont("Helvetica", 13)
    c.setFillColor(colors.HexColor('#90CAF9'))
    c.drawCentredString(page_width / 2, page_height - 158, "CERTIFICATE OF PAPER PRESENTATION")

    # ─── DIVIDER ───
    c.setStrokeColor(colors.HexColor('#4FC3F7'))
    c.setLineWidth(0.5)
    c.line(page_width / 2 - 150, page_height - 170, page_width / 2 + 150, page_height - 170)

    # ─── THIS IS TO CERTIFY ───
    c.setFont("Helvetica", 11)
    c.setFillColor(colors.HexColor('#B0BEC5'))
    c.drawCentredString(page_width / 2, page_height - 200, "This is to certify that")

    # ─── AUTHOR NAME ───
    c.setFont("Helvetica-Bold", 32)
    c.setFillColor(colors.HexColor('#FFFFFF'))
    c.drawCentredString(page_width / 2, page_height - 240, author_name)

    # ─── UNDERLINE FOR NAME ───
    name_width = c.stringWidth(author_name, "Helvetica-Bold", 32)
    c.setStrokeColor(colors.HexColor('#FFB74D'))
    c.setLineWidth(1.5)
    c.line(
        page_width / 2 - name_width / 2,
        page_height - 248,
        page_width / 2 + name_width / 2,
        page_height - 248
    )

    # ─── HAS PRESENTED ───
    c.setFont("Helvetica", 11)
    c.setFillColor(colors.HexColor('#B0BEC5'))
    c.drawCentredString(
        page_width / 2, page_height - 272,
        "has successfully presented the research paper"
    )

    # ─── PAPER TITLE ───
    c.setFont("Helvetica-Bold", 16)
    c.setFillColor(colors.HexColor('#4FC3F7'))
    # Handle long titles
    if len(paper_title) > 60:
        words = paper_title.split()
        line1 = ""
        line2 = ""
        for word in words:
            if len(line1) + len(word) < 55:
                line1 += word + " "
            else:
                line2 += word + " "
        c.drawCentredString(page_width / 2, page_height - 300, f'"{line1.strip()}')
        c.drawCentredString(page_width / 2, page_height - 320, f'{line2.strip()}"')
        title_y = page_height - 340
    else:
        c.drawCentredString(page_width / 2, page_height - 300, f'"{paper_title}"')
        title_y = page_height - 320

    # ─── AT THE CONFERENCE ───
    c.setFont("Helvetica", 11)
    c.setFillColor(colors.HexColor('#B0BEC5'))
    c.drawCentredString(
        page_width / 2, title_y - 20,
        "at the conference"
    )

    # ─── DETAILS BOX ───
    box_y = title_y - 100
    box_x = page_width / 2 - 200
    c.setFillColor(colors.HexColor('#0D1F3C'))
    c.setStrokeColor(colors.HexColor('#1565C0'))
    c.setLineWidth(1)
    c.roundRect(box_x, box_y, 400, 70, 8, fill=1, stroke=1)

    # Details text
    c.setFont("Helvetica-Bold", 10)
    c.setFillColor(colors.HexColor('#4FC3F7'))
    c.drawCentredString(page_width / 2, box_y + 52, "📅 DATE & VENUE")

    c.setFont("Helvetica", 10)
    c.setFillColor(colors.HexColor('#FFFFFF'))
    c.drawCentredString(
        page_width / 2, box_y + 35,
        f"Date: {presentation_date}  |  Time: {presentation_time}  |  Room: {room_name}"
    )
    c.setFillColor(colors.HexColor('#90CAF9'))
    c.drawCentredString(
        page_width / 2, box_y + 18,
        f"Paper ID: {paper_id}"
    )

    # ─── SIGNATURE LINE ───
    sig_y = 110
    # Left signature
    c.setStrokeColor(colors.HexColor('#4FC3F7'))
    c.setLineWidth(1)
    c.line(80, sig_y, 230, sig_y)
    c.setFont("Helvetica-Bold", 9)
    c.setFillColor(colors.HexColor('#90CAF9'))
    c.drawCentredString(155, sig_y - 15, "Program Chair")
    c.drawCentredString(155, sig_y - 27, conference_name[:30])

    # Right signature
    c.line(page_width - 230, sig_y, page_width - 80, sig_y)
    c.drawCentredString(page_width - 155, sig_y - 15, "Conference Secretary")
    c.drawCentredString(page_width - 155, sig_y - 27, "AI Conference System")

    # ─── SEAL / STAMP ───
    c.setStrokeColor(colors.HexColor('#FFB74D'))
    c.setFillColor(colors.HexColor('#FFB74D'))
    c.setLineWidth(2)
    c.circle(page_width / 2, sig_y - 10, 35, fill=0, stroke=1)
    c.circle(page_width / 2, sig_y - 10, 30, fill=0, stroke=1)
    c.setFont("Helvetica-Bold", 7)
    c.setFillColor(colors.HexColor('#FFB74D'))
    c.drawCentredString(page_width / 2, sig_y - 6, "OFFICIAL")
    c.drawCentredString(page_width / 2, sig_y - 16, "SEAL")

    # ─── BOTTOM TEXT ───
    c.setFont("Helvetica", 8)
    c.setFillColor(colors.HexColor('#546E7A'))
    c.drawCentredString(
        page_width / 2, 50,
        "This certificate was generated automatically by AI Conference Organizer System"
    )

    c.save()
    buffer.seek(0)
    return buffer