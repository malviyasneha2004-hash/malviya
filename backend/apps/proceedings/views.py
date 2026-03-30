import os
from io import BytesIO
from django.conf import settings
from django.http import FileResponse
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY

from apps.papers.models import Paper
from apps.schedule.models import ScheduleSlot


def build_proceedings_pdf(conference_name="International Conference on Computer Science 2025"):
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2.5 * cm,
        bottomMargin=2 * cm
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        'ConferenceTitle',
        parent=styles['Title'],
        fontSize=22,
        textColor=colors.HexColor('#1565C0'),
        spaceAfter=12,
        alignment=TA_CENTER,
        fontName='Helvetica-Bold'
    )
    subtitle_style = ParagraphStyle(
        'Subtitle',
        parent=styles['Normal'],
        fontSize=13,
        textColor=colors.HexColor('#37474F'),
        spaceAfter=6,
        alignment=TA_CENTER,
    )
    section_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading1'],
        fontSize=14,
        textColor=colors.HexColor('#0D47A1'),
        spaceAfter=8,
        spaceBefore=16,
        fontName='Helvetica-Bold',
    )
    paper_title_style = ParagraphStyle(
        'PaperTitle',
        parent=styles['Normal'],
        fontSize=11,
        textColor=colors.HexColor('#1A237E'),
        spaceBefore=10,
        spaceAfter=3,
        fontName='Helvetica-Bold',
    )
    normal_style = ParagraphStyle(
        'NormalText',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.HexColor('#424242'),
        spaceAfter=4,
        leading=14,
    )
    abstract_style = ParagraphStyle(
        'Abstract',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.HexColor('#546E7A'),
        spaceAfter=6,
        leading=13,
        leftIndent=12,
        alignment=TA_JUSTIFY,
    )

    story = []

    # Cover page
    story.append(Spacer(1, 2 * cm))
    story.append(Paragraph(conference_name, title_style))
    story.append(Spacer(1, 0.3 * cm))
    story.append(Paragraph("Conference Proceedings", subtitle_style))
    story.append(Paragraph("December 2025", subtitle_style))
    story.append(Spacer(1, 0.5 * cm))
    story.append(HRFlowable(
        width="100%", thickness=2,
        color=colors.HexColor('#1565C0')
    ))
    story.append(Spacer(1, 0.3 * cm))

    accepted_papers = Paper.objects.filter(
        status='accepted'
    ).order_by('track', 'submitted_at')

    story.append(Paragraph(
        f"Total Accepted Papers: {accepted_papers.count()}",
        subtitle_style
    ))
    story.append(Spacer(1, 1 * cm))

    # Stats table
    tracks = accepted_papers.values_list('track', flat=True).distinct()
    stats_data = [['Research Track', 'Papers Accepted']]
    for track in tracks:
        count = accepted_papers.filter(track=track).count()
        track_name = dict(Paper.TRACK_CHOICES).get(track, track)
        stats_data.append([track_name, str(count)])

    if len(stats_data) > 1:
        stats_table = Table(stats_data, colWidths=[12 * cm, 4 * cm])
        stats_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1565C0')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'CENTER'),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#BBDEFB')),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [
                colors.white, colors.HexColor('#E3F2FD')
            ]),
            ('FONTSIZE', (0, 1), (-1, -1), 9),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ]))
        story.append(stats_table)

    story.append(PageBreak())

    # Table of contents
    story.append(Paragraph("Table of Contents", section_style))
    story.append(HRFlowable(
        width="100%", thickness=1,
        color=colors.HexColor('#BBDEFB')
    ))
    story.append(Spacer(1, 0.3 * cm))

    for i, paper in enumerate(accepted_papers, 1):
        toc_line = f"{i}. {paper.title} — {paper.author.full_name}"
        story.append(Paragraph(toc_line, normal_style))

    story.append(PageBreak())

    # Papers by track
    current_track = None
    for paper in accepted_papers:
        if paper.track != current_track:
            current_track = paper.track
            track_name = dict(Paper.TRACK_CHOICES).get(
                paper.track, paper.track
            )
            story.append(Paragraph(
                f"Track: {track_name}", section_style
            ))
            story.append(HRFlowable(
                width="100%", thickness=1,
                color=colors.HexColor('#BBDEFB')
            ))

        story.append(Paragraph(paper.title, paper_title_style))
        story.append(Paragraph(
            f"Authors: {paper.author.full_name}"
            + (f", {paper.co_authors}" if paper.co_authors else ""),
            normal_style
        ))
        story.append(Paragraph(
            f"Institution: {paper.institution}", normal_style
        ))
        story.append(Paragraph(
            f"Paper ID: {paper.paper_id}", normal_style
        ))

        if paper.keywords:
            story.append(Paragraph(
                f"Keywords: {paper.keywords}", normal_style
            ))

        if paper.ai_topics:
            topics = ', '.join(paper.ai_topics)
            story.append(Paragraph(
                f"AI Topics: {topics}", normal_style
            ))

        try:
            slot = paper.schedule_slot
            story.append(Paragraph(
                f"Scheduled: {slot.date} | "
                f"{slot.start_time}–{slot.end_time} | "
                f"{slot.room.name}",
                normal_style
            ))
        except Exception:
            pass

        story.append(Paragraph("Abstract:", ParagraphStyle(
            'AbstractLabel',
            parent=styles['Normal'],
            fontSize=9,
            fontName='Helvetica-Bold',
            spaceBefore=4
        )))
        story.append(Paragraph(paper.abstract[:1500], abstract_style))

        if paper.ai_summary:
            story.append(Paragraph(
                f"AI Summary: {paper.ai_summary}",
                ParagraphStyle(
                    'AISummary',
                    parent=styles['Normal'],
                    fontSize=8,
                    textColor=colors.HexColor('#78909C'),
                    leftIndent=12,
                    spaceAfter=4,
                )
            ))

        story.append(Spacer(1, 0.4 * cm))
        story.append(HRFlowable(
            width="100%", thickness=0.5,
            color=colors.HexColor('#E0E0E0')
        ))

    doc.build(story)
    buffer.seek(0)
    return buffer


class GenerateProceedingsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN
            )

        conference_name = request.data.get(
            'conference_name',
            'International Conference on Computer Science 2025'
        )

        try:
            buffer = build_proceedings_pdf(conference_name)
            response = FileResponse(
                buffer,
                as_attachment=True,
                filename='conference_proceedings.pdf',
                content_type='application/pdf'
            )
            return response
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class DownloadCertificateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, paper_id):
        from apps.utils.certificate_generator import generate_certificate

        try:
            paper = Paper.objects.get(
                paper_id=paper_id,
                author=request.user,
                status='accepted'
            )
        except Paper.DoesNotExist:
            return Response(
                {'error': 'Accepted paper not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            slot = paper.schedule_slot
            date_str = str(slot.date)
            time_str = str(slot.start_time)
            room_str = slot.room.name
        except Exception:
            date_str = "December 15, 2025"
            time_str = "09:00 AM"
            room_str = "Main Hall"

        buffer = generate_certificate(
            author_name=request.user.full_name,
            paper_title=paper.title,
            paper_id=paper.paper_id,
            conference_name="International Conference on Computer Science 2025",
            presentation_date=date_str,
            presentation_time=time_str,
            room_name=room_str,
        )

        return FileResponse(
            buffer,
            as_attachment=True,
            filename=f'Certificate_{paper_id}.pdf',
            content_type='application/pdf'
        )