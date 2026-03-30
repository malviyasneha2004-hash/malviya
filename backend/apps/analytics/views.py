from django.db.models import Count, Avg, Q
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.papers.models import Paper
from apps.reviews.models import Review, ReviewAssignment
from apps.payments.models import Payment
from apps.users.models import User
from apps.schedule.models import ScheduleSlot


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.role == 'admin':
            stats = {
                'total_papers': Paper.objects.count(),
                'submitted': Paper.objects.filter(status='submitted').count(),
                'under_review': Paper.objects.filter(status='under_review').count(),
                'accepted': Paper.objects.filter(status='accepted').count(),
                'rejected': Paper.objects.filter(status='rejected').count(),
                'revision_required': Paper.objects.filter(status='revision_required').count(),
                'total_users': User.objects.count(),
                'total_authors': User.objects.filter(role='author').count(),
                'total_reviewers': User.objects.filter(role='reviewer').count(),
                'total_reviews': Review.objects.count(),
                'total_revenue': float(
                    Payment.objects.filter(status='completed').aggregate(
                        total=Count('amount')
                    )['total'] or 0
                ),
                'scheduled_papers': ScheduleSlot.objects.count(),
                'papers_by_track': list(
                    Paper.objects.values('track').annotate(count=Count('id')).order_by('-count')
                ),
                'papers_by_status': list(
                    Paper.objects.values('status').annotate(count=Count('id'))
                ),
                'monthly_submissions': list(
                    Paper.objects.extra(select={'month': "to_char(submitted_at, 'YYYY-MM')"})
                    .values('month').annotate(count=Count('id')).order_by('month')
                ),
                'avg_review_score': float(
                    Review.objects.aggregate(avg=Avg('overall_score'))['avg'] or 0
                ),
            }

        elif user.role == 'author':
            my_papers = Paper.objects.filter(author=user)
            stats = {
                'my_papers': my_papers.count(),
                'submitted': my_papers.filter(status='submitted').count(),
                'under_review': my_papers.filter(status='under_review').count(),
                'accepted': my_papers.filter(status='accepted').count(),
                'rejected': my_papers.filter(status='rejected').count(),
                'papers_by_track': list(
                    my_papers.values('track').annotate(count=Count('id'))
                ),
            }

        elif user.role == 'reviewer':
            my_assignments = ReviewAssignment.objects.filter(reviewer=user)
            stats = {
                'total_assigned': my_assignments.count(),
                'completed': my_assignments.filter(is_completed=True).count(),
                'pending': my_assignments.filter(is_completed=False).count(),
                'avg_score_given': float(
                    Review.objects.filter(reviewer=user).aggregate(
                        avg=Avg('overall_score')
                    )['avg'] or 0
                ),
            }

        else:
            stats = {}

        return Response(stats)