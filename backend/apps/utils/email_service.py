from django.core.mail import send_mail, EmailMessage
from django.conf import settings


def send_submission_confirmation(author_email, author_name, paper_id, title, ai_topics, ai_score):
    subject = f"✅ Paper Submitted Successfully — {paper_id}"
    message = f"""
Dear {author_name},

Your paper has been successfully submitted!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📄 PAPER DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Paper ID  : {paper_id}
Title     : {title}
AI Score  : {ai_score}/10
AI Topics : {', '.join(ai_topics) if ai_topics else 'Processing...'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏭️ NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. AI is analyzing your paper
2. Decision will be sent shortly
3. Check your email for results

Login: http://localhost:3000

Best regards,
AI Conference Organizer System
    """
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[author_email],
            fail_silently=False,
        )
        print(f"✅ Submission email sent to {author_email}")
        return True
    except Exception as e:
        print(f"❌ Email error: {str(e)}")
        return False


def send_review_decision_email(author_email, author_name, paper_id, title, decision, score, reasoning, conference_date=None):
    if decision == 'accepted':
        status_line = "🎉 CONGRATULATIONS! Your paper has been ACCEPTED!"
        emoji = "✅"
        action = f"Your paper will be presented at the conference on {conference_date or 'TBD'}."
    elif decision in ['minor_revision', 'major_revision']:
        status_line = "📝 Your paper requires REVISION"
        emoji = "✏️"
        action = "Please revise your paper and resubmit within 7 days."
    else:
        status_line = "❌ We regret to inform you that your paper was NOT accepted"
        emoji = "📭"
        action = "You may resubmit an improved version for the next conference."

    subject = f"{emoji} Paper Decision: {decision.upper()} — {paper_id}"
    message = f"""
Dear {author_name},

{status_line}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 REVIEW RESULTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Paper ID    : {paper_id}
Title       : {title}
Final Score : {score}/10
Decision    : {decision.upper().replace('_', ' ')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 AI REVIEW SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{reasoning}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏭️ NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{action}

Login: http://localhost:3000

Best regards,
AI Conference Organizer System
    """
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[author_email],
            fail_silently=False,
        )
        print(f"✅ Decision email sent to {author_email}")
        return True
    except Exception as e:
        print(f"❌ Email error: {str(e)}")
        return False


def send_schedule_email(author_email, author_name, paper_id, title, date, time, room):
    subject = f"📅 Your Presentation Scheduled — {paper_id}"
    message = f"""
Dear {author_name},

Your accepted paper has been scheduled!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 PRESENTATION SCHEDULE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Paper ID  : {paper_id}
Title     : {title}
Date      : {date}
Time      : {time}
Room      : {room}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 INSTRUCTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Arrive 15 minutes before your slot
- Duration: 20 minutes + 10 min Q&A
- Bring presentation on USB drive

Login: http://localhost:3000

Best regards,
AI Conference Organizer System
    """
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[author_email],
            fail_silently=False,
        )
        print(f"✅ Schedule email sent to {author_email}")
        return True
    except Exception as e:
        print(f"❌ Email error: {str(e)}")
        return False


def send_reviewer_assignment_email(reviewer_email, reviewer_name, paper_id, paper_title, paper_abstract):
    subject = f"🔍 New Paper Assigned for Review — {paper_id}"
    message = f"""
Dear {reviewer_name},

A new paper has been assigned to you for review.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📄 PAPER DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Paper ID : {paper_id}
Title    : {paper_title}

Abstract :
{paper_abstract[:500]}...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏰ DEADLINE: 7 days from today
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Login: http://localhost:3000

Best regards,
AI Conference Organizer System
    """
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[reviewer_email],
            fail_silently=False,
        )
        print(f"✅ Reviewer email sent to {reviewer_email}")
        return True
    except Exception as e:
        print(f"❌ Email error: {str(e)}")
        return False


def send_certificate_email(
    author_email,
    author_name,
    paper_id,
    paper_title,
    conference_name,
    presentation_date,
    presentation_time,
    room_name,
):
    subject = f"🎓 Certificate of Presentation — {paper_id}"
    message = f"""
Dear {author_name},

Congratulations! Your Certificate of Presentation is attached.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎓 CERTIFICATE DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Paper ID   : {paper_id}
Title      : {paper_title}
Date       : {presentation_date}
Time       : {presentation_time}
Room       : {room_name}
Conference : {conference_name}

Certificate is attached as PDF.

Best regards,
AI Conference Organizer System
    """
    try:
        from apps.utils.certificate_generator import generate_certificate
        cert_buffer = generate_certificate(
            author_name=author_name,
            paper_title=paper_title,
            paper_id=paper_id,
            conference_name=conference_name,
            presentation_date=presentation_date,
            presentation_time=presentation_time,
            room_name=room_name,
        )
        email = EmailMessage(
            subject=subject,
            body=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[author_email],
        )
        email.attach(
            f'Certificate_{paper_id}.pdf',
            cert_buffer.read(),
            'application/pdf'
        )
        email.send()
        print(f"✅ Certificate email sent to {author_email}")
        return True
    except Exception as e:
        print(f"❌ Certificate email error: {str(e)}")
        return False