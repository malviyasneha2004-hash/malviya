import re
import json
from groq import Groq
from django.conf import settings
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Review, ReviewAssignment
from .serializers import ReviewSerializer, ReviewCreateSerializer, ReviewAssignmentSerializer
from apps.papers.models import Paper


def get_ai_recommendation(paper, reviews):
    try:
        client = Groq(api_key=settings.GROQ_API_KEY)
        review_data = [
            {
                'overall': r.overall_score,
                'recommendation': r.recommendation,
            }
            for r in reviews
        ]
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{
                "role": "user",
                "content": f"""Based on these review scores, return ONLY JSON:
{{"decision": "accept", "reasoning": "explanation here"}}

Rules:
- avg >= 7.5 = accept
- avg 5-7.4 = minor_revision
- avg 3-4.9 = major_revision
- avg < 3 = reject

Reviews: {json.dumps(review_data)}"""
            }],
            max_tokens=200
        )
        content = response.choices[0].message.content.strip()
        json_match = re.search(r'\{.*\}', content, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())
            return result.get('decision', 'reject'), result.get('reasoning', '')
        return 'reject', 'Could not parse AI response'
    except Exception as e:
        scores = [r.overall_score for r in reviews]
        avg = sum(scores) / len(scores) if scores else 0
        if avg >= 7.5:
            decision = 'accept'
        elif avg >= 5.0:
            decision = 'minor_revision'
        elif avg >= 3.0:
            decision = 'major_revision'
        else:
            decision = 'reject'
        return decision, f"Score based decision. Average: {avg:.1f}"


class ReviewListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ReviewCreateSerializer
        return ReviewSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Review.objects.all()
        elif user.role == 'reviewer':
            return Review.objects.filter(reviewer=user)
        paper_id = self.request.query_params.get('paper_id')
        if paper_id:
            return Review.objects.filter(
                paper__id=paper_id,
                paper__author=user
            )
        return Review.objects.none()

    def perform_create(self, serializer):
        review = serializer.save(reviewer=self.request.user)

        # Assignment complete mark karo
        assignment = review.assignment
        assignment.is_completed = True
        assignment.save()

        paper = review.paper
        all_reviews = paper.reviews.all()

        # AI Decision
        try:
            decision, reasoning = get_ai_recommendation(paper, all_reviews)

            status_map = {
                'accept': 'accepted',
                'minor_revision': 'revision_required',
                'major_revision': 'revision_required',
                'reject': 'rejected',
            }

            from django.utils import timezone
            paper.status = status_map.get(decision, 'rejected')
            paper.decision_date = timezone.now()
            paper.save()

            review.ai_recommendation = decision
            review.ai_reasoning = reasoning
            review.save()

            avg_score = round(
                sum(r.overall_score for r in all_reviews) / all_reviews.count(), 1
            )

            # Decision email to author
            try:
                from apps.utils.email_service import send_review_decision_email
                send_review_decision_email(
                    author_email=paper.author.email,
                    author_name=paper.author.full_name,
                    paper_id=paper.paper_id,
                    title=paper.title,
                    decision=decision,
                    score=avg_score,
                    reasoning=reasoning,
                    conference_date="December 15, 2025",
                )
            except Exception as e:
                print(f"Decision email error: {e}")

            # Auto schedule agar accepted
            if paper.status == 'accepted':
                try:
                    from apps.schedule.models import Room, ScheduleSlot
                    from datetime import date, time as dtime

                    rooms = list(Room.objects.all())
                    if not rooms:
                        rooms = [
                            Room.objects.create(
                                name='Hall A', capacity=200
                            ),
                            Room.objects.create(
                                name='Hall B', capacity=150
                            ),
                        ]

                    time_slots = [
                        (dtime(9, 0), dtime(9, 30)),
                        (dtime(9, 30), dtime(10, 0)),
                        (dtime(10, 0), dtime(10, 30)),
                        (dtime(10, 30), dtime(11, 0)),
                        (dtime(11, 30), dtime(12, 0)),
                        (dtime(14, 0), dtime(14, 30)),
                        (dtime(14, 30), dtime(15, 0)),
                        (dtime(15, 0), dtime(15, 30)),
                    ]

                    existing_count = ScheduleSlot.objects.count()

                    if not ScheduleSlot.objects.filter(paper=paper).exists():
                        idx = existing_count % len(time_slots)
                        start_t, end_t = time_slots[idx]
                        room = rooms[existing_count % len(rooms)]

                        slot = ScheduleSlot.objects.create(
                            paper=paper,
                            room=room,
                            date=date(2025, 12, 15),
                            start_time=start_t,
                            end_time=end_t,
                            session_title=f"Session: {paper.track}",
                            order=existing_count,
                        )

                        # Schedule email to author
                        try:
                            from apps.utils.email_service import send_schedule_email
                            send_schedule_email(
                                author_email=paper.author.email,
                                author_name=paper.author.full_name,
                                paper_id=paper.paper_id,
                                title=paper.title,
                                date="December 15, 2025",
                                time=str(start_t),
                                room=slot.room.name,
                            )
                        except Exception as e:
                            print(f"Schedule email error: {e}")

                except Exception as e:
                    print(f"Schedule creation error: {e}")

        except Exception as e:
            print(f"AI decision error: {e}")

        # n8n webhook
        try:
            from apps.papers.views import trigger_n8n_webhook
            trigger_n8n_webhook('paper-decision', {
                'paperId': paper.paper_id,
                'authorEmail': paper.author.email,
            })
        except Exception:
            pass


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Review.objects.all()
        return Review.objects.filter(reviewer=self.request.user)


class MyAssignmentsView(generics.ListAPIView):
    serializer_class = ReviewAssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ReviewAssignment.objects.filter(
            reviewer=self.request.user
        )


class PaperReviewsView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        paper_pk = self.kwargs.get('paper_pk')
        return Review.objects.filter(paper__id=paper_pk)