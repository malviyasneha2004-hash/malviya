import re
import json
import requests
from groq import Groq
from django.conf import settings
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Paper
from .serializers import PaperSerializer, PaperCreateSerializer
from apps.users.models import User


def extract_ai_topics(abstract, title):
    try:
        client = Groq(api_key=settings.GROQ_API_KEY)
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are an academic paper classifier. Return ONLY valid JSON."
                },
                {
                    "role": "user",
                    "content": f"""Analyze this paper and return ONLY this JSON:
{{"topics": ["topic1", "topic2", "topic3", "topic4", "topic5"], "summary": "one sentence summary", "score": 8.5}}

Title: {title}
Abstract: {abstract}"""
                }
            ],
            max_tokens=300,
            temperature=0.3
        )
        content = response.choices[0].message.content.strip()
        json_match = re.search(r'\{.*\}', content, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return {"topics": [], "summary": "", "score": 0.0}
    except Exception as e:
        return {"topics": [], "summary": "", "score": 0.0, "error": str(e)}


def get_instant_decision(title, abstract, ai_score):
    try:
        client = Groq(api_key=settings.GROQ_API_KEY)
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{
                "role": "user",
                "content": f"""You are a conference paper reviewer.
Read this paper and decide: accept or reject.

Title: {title}
Abstract: {abstract}
AI Quality Score: {ai_score}/10

Rules:
- Score >= 6.0 AND abstract is meaningful = accept
- Score < 6.0 OR abstract is too short = reject

Return ONLY this JSON:
{{"decision": "accept", "reason": "explanation in 2 lines"}}"""
            }],
            max_tokens=200,
            temperature=0.3,
        )
        content = response.choices[0].message.content.strip()
        json_match = re.search(r'\{.*\}', content, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())
            return result.get('decision', 'reject'), result.get('reason', '')
        score = ai_score or 0
        decision = 'accept' if score >= 6.0 else 'reject'
        return decision, f"Score based: {score}/10"
    except Exception as e:
        score = ai_score or 0
        decision = 'accept' if score >= 6.0 else 'reject'
        return decision, f"Auto decision. Score: {score}/10"


def trigger_n8n_webhook(event_name, data):
    try:
        url = f"{settings.N8N_WEBHOOK_BASE_URL}/{event_name}"
        requests.post(url, json=data, timeout=5)
    except Exception:
        pass


class PaperListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return PaperCreateSerializer
        return PaperSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Paper.objects.all()
        elif user.role == 'reviewer':
            return Paper.objects.filter(
                status__in=['under_review', 'accepted', 'rejected']
            )
        return Paper.objects.filter(author=user)

    def perform_create(self, serializer):
        paper = serializer.save(author=self.request.user)

        # STEP 1 — AI Analysis
        ai_result = extract_ai_topics(paper.abstract, paper.title)
        paper.ai_topics = ai_result.get('topics', [])
        paper.ai_summary = ai_result.get('summary', '')
        paper.ai_score = ai_result.get('score', 0.0)

        # STEP 2 — Instant Accept/Reject
        decision, reason = get_instant_decision(
            paper.title,
            paper.abstract,
            paper.ai_score
        )
        paper.status = 'accepted' if decision == 'accept' else 'rejected'
        if reason:
            paper.ai_summary = f"{paper.ai_summary} | Decision: {reason}"
        paper.save()

        # STEP 3 — Emails
        try:
            from apps.utils.email_service import (
                send_submission_confirmation,
                send_review_decision_email,
            )
            send_submission_confirmation(
                author_email=self.request.user.email,
                author_name=self.request.user.full_name,
                paper_id=paper.paper_id,
                title=paper.title,
                ai_topics=paper.ai_topics,
                ai_score=paper.ai_score,
            )
            send_review_decision_email(
                author_email=self.request.user.email,
                author_name=self.request.user.full_name,
                paper_id=paper.paper_id,
                title=paper.title,
                decision=paper.status,
                score=paper.ai_score,
                reasoning=reason,
                conference_date="December 15, 2025",
            )
        except Exception as e:
            print(f"Email error: {e}")

        # STEP 4 — Auto Schedule if Accepted
        if paper.status == 'accepted':
            try:
                from apps.schedule.models import Room, ScheduleSlot
                from datetime import date, time as dtime

                rooms = list(Room.objects.all())
                if not rooms:
                    rooms = [
                        Room.objects.create(name='Hall A', capacity=200),
                        Room.objects.create(name='Hall B', capacity=150),
                        Room.objects.create(name='Hall C', capacity=100),
                    ]

                time_slots = [
                    (dtime(9, 0), dtime(9, 30)),
                    (dtime(9, 30), dtime(10, 0)),
                    (dtime(10, 0), dtime(10, 30)),
                    (dtime(10, 30), dtime(11, 0)),
                    (dtime(11, 0), dtime(11, 30)),
                    (dtime(14, 0), dtime(14, 30)),
                    (dtime(14, 30), dtime(15, 0)),
                    (dtime(15, 0), dtime(15, 30)),
                    (dtime(15, 30), dtime(16, 0)),
                ]

                existing = ScheduleSlot.objects.count()
                if not ScheduleSlot.objects.filter(paper=paper).exists():
                    idx = existing % len(time_slots)
                    start_t, end_t = time_slots[idx]
                    room = rooms[existing % len(rooms)]

                    slot = ScheduleSlot.objects.create(
                        paper=paper,
                        room=room,
                        date=date(2025, 12, 15),
                        start_time=start_t,
                        end_time=end_t,
                        session_title=f"Session: {paper.track}",
                        order=existing,
                    )

                    try:
                        from apps.utils.email_service import send_schedule_email
                        send_schedule_email(
                            author_email=self.request.user.email,
                            author_name=self.request.user.full_name,
                            paper_id=paper.paper_id,
                            title=paper.title,
                            date="December 15, 2025",
                            time=str(start_t),
                            room=slot.room.name,
                        )
                    except Exception as e:
                        print(f"Schedule email error: {e}")

            except Exception as e:
                print(f"Schedule error: {e}")

        # n8n webhook
        trigger_n8n_webhook('paper-submitted', {
            'paperId': paper.paper_id,
            'title': paper.title,
            'authorEmail': self.request.user.email,
            'status': paper.status,
            'aiScore': paper.ai_score,
        })


class PaperDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PaperSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Paper.objects.all()
        return Paper.objects.filter(author=user)


class PaperStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role not in ['admin']:
            return Response(
                {'error': 'Only admins can update paper status.'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            paper = Paper.objects.get(pk=pk)
            new_status = request.data.get('status')
            if new_status not in dict(Paper.STATUS_CHOICES):
                return Response(
                    {'error': 'Invalid status.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            paper.status = new_status
            paper.save()
            trigger_n8n_webhook('paper-status-changed', {
                'paperId': paper.paper_id,
                'title': paper.title,
                'authorEmail': paper.author.email,
                'newStatus': new_status,
            })
            return Response(PaperSerializer(paper).data)
        except Paper.DoesNotExist:
            return Response(
                {'error': 'Paper not found.'},
                status=status.HTTP_404_NOT_FOUND
            )


class AssignReviewerView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            paper = Paper.objects.get(pk=pk)
            reviewer_id = request.data.get('reviewer_id')
            reviewer = User.objects.get(pk=reviewer_id, role='reviewer')
            from apps.reviews.models import ReviewAssignment
            assignment, created = ReviewAssignment.objects.get_or_create(
                paper=paper, reviewer=reviewer
            )
            if created:
                paper.status = 'under_review'
                paper.save()
                trigger_n8n_webhook('reviewer-assigned', {
                    'paperId': paper.paper_id,
                    'paperTitle': paper.title,
                    'reviewerEmail': reviewer.email,
                    'reviewerName': reviewer.full_name,
                })
            return Response({'message': 'Reviewer assigned successfully.'})
        except (Paper.DoesNotExist, User.DoesNotExist) as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_404_NOT_FOUND
            )


class AutoAssignReviewersView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            paper = Paper.objects.get(pk=pk)
            reviewers = User.objects.filter(role='reviewer')

            if not reviewers.exists():
                return Response(
                    {'error': 'No reviewers available.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            try:
                client = Groq(api_key=settings.GROQ_API_KEY)
                reviewer_list = [
                    {
                        'id': r.id,
                        'name': r.full_name,
                        'area': r.research_area
                    }
                    for r in reviewers
                ]
                response = client.chat.completions.create(
                    model="llama-3.3-70b-versatile",
                    messages=[{
                        "role": "user",
                        "content": f"""Select best 2 reviewers for this paper.
Paper topics: {paper.ai_topics}
Paper track: {paper.track}
Reviewers: {reviewer_list}
Return ONLY JSON: {{"reviewer_ids": [id1, id2]}}"""
                    }],
                    max_tokens=100
                )
                content = response.choices[0].message.content.strip()
                json_match = re.search(r'\{.*\}', content, re.DOTALL)
                if json_match:
                    result = json.loads(json_match.group())
                    selected_ids = result.get('reviewer_ids', [])[:2]
                else:
                    selected_ids = list(
                        reviewers.values_list('id', flat=True)[:2]
                    )
            except Exception:
                selected_ids = list(
                    reviewers.values_list('id', flat=True)[:2]
                )

            from apps.reviews.models import ReviewAssignment
            assigned = []
            for rid in selected_ids:
                try:
                    reviewer = User.objects.get(pk=rid)
                    ReviewAssignment.objects.get_or_create(
                        paper=paper,
                        reviewer=reviewer
                    )
                    assigned.append(reviewer.full_name)
                    trigger_n8n_webhook('reviewer-assigned', {
                        'paperId': paper.paper_id,
                        'paperTitle': paper.title,
                        'reviewerEmail': reviewer.email,
                        'reviewerName': reviewer.full_name,
                    })
                except User.DoesNotExist:
                    pass

            paper.status = 'under_review'
            paper.save()
            return Response({
                'message': f'Auto-assigned: {", ".join(assigned)}'
            })

        except Paper.DoesNotExist:
            return Response(
                {'error': 'Paper not found.'},
                status=status.HTTP_404_NOT_FOUND
            )