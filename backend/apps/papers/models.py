from django.db import models
from apps.users.models import User


class Paper(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
        ('under_review', 'Under Review'),
        ('revision_required', 'Revision Required'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
        ('withdrawn', 'Withdrawn'),
    ]

    TRACK_CHOICES = [
        ('AI_ML', 'Artificial Intelligence & Machine Learning'),
        ('Data_Science', 'Data Science & Analytics'),
        ('Cloud_Computing', 'Cloud Computing & DevOps'),
        ('Cybersecurity', 'Cybersecurity & Privacy'),
        ('IoT', 'Internet of Things'),
        ('Blockchain', 'Blockchain & Web3'),
        ('HCI', 'Human-Computer Interaction'),
        ('Software_Eng', 'Software Engineering'),
    ]

    paper_id = models.CharField(max_length=20, unique=True, editable=False)
    title = models.CharField(max_length=500)
    abstract = models.TextField()
    keywords = models.CharField(max_length=500, blank=True)
    track = models.CharField(max_length=50, choices=TRACK_CHOICES)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='submitted')

    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='papers')
    co_authors = models.CharField(max_length=1000, blank=True)
    institution = models.CharField(max_length=255)

    file = models.FileField(upload_to='papers/', blank=True, null=True)
    ai_topics = models.JSONField(default=list, blank=True)
    ai_summary = models.TextField(blank=True)
    ai_score = models.FloatField(null=True, blank=True)

    payment_status = models.BooleanField(default=False)
    submission_fee = models.DecimalField(max_digits=10, decimal_places=2, default=50.00)

    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    decision_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'papers'
        ordering = ['-submitted_at']

    def __str__(self):
        return f"{self.paper_id}: {self.title}"

    def save(self, *args, **kwargs):
        if not self.paper_id:
            import uuid
            self.paper_id = 'CONF-' + str(uuid.uuid4())[:8].upper()
        super().save(*args, **kwargs)