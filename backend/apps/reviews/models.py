from django.db import models
from apps.users.models import User
from apps.papers.models import Paper


class ReviewAssignment(models.Model):
    paper = models.ForeignKey(Paper, on_delete=models.CASCADE, related_name='assignments')
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='assignments')
    assigned_at = models.DateTimeField(auto_now_add=True)
    deadline = models.DateTimeField(null=True, blank=True)
    is_completed = models.BooleanField(default=False)

    class Meta:
        db_table = 'review_assignments'
        unique_together = ['paper', 'reviewer']

    def __str__(self):
        return f"{self.reviewer.full_name} reviews {self.paper.paper_id}"


class Review(models.Model):
    RECOMMENDATION_CHOICES = [
        ('accept', 'Accept'),
        ('minor_revision', 'Minor Revision'),
        ('major_revision', 'Major Revision'),
        ('reject', 'Reject'),
    ]

    assignment = models.OneToOneField(ReviewAssignment, on_delete=models.CASCADE, related_name='review')
    paper = models.ForeignKey(Paper, on_delete=models.CASCADE, related_name='reviews')
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')

    originality = models.IntegerField()       # 1–10
    methodology = models.IntegerField()       # 1–10
    clarity = models.IntegerField()           # 1–10
    contribution = models.IntegerField()      # 1–10
    overall_score = models.FloatField()

    recommendation = models.CharField(max_length=20, choices=RECOMMENDATION_CHOICES)
    comments = models.TextField()
    confidential_comments = models.TextField(blank=True)

    ai_recommendation = models.CharField(max_length=20, blank=True)
    ai_reasoning = models.TextField(blank=True)

    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'reviews'

    def save(self, *args, **kwargs):
        self.overall_score = round(
            (self.originality + self.methodology + self.clarity + self.contribution) / 4, 2
        )
        super().save(*args, **kwargs)