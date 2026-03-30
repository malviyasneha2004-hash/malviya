from rest_framework import serializers
from .models import Paper
from apps.users.serializers import UserSerializer


class PaperSerializer(serializers.ModelSerializer):
    author_detail = UserSerializer(source='author', read_only=True)

    class Meta:
        model = Paper
        fields = ['id', 'paper_id', 'title', 'abstract', 'keywords',
                  'track', 'status', 'author', 'author_detail',
                  'co_authors', 'institution', 'file', 'ai_topics',
                  'ai_summary', 'ai_score', 'payment_status',
                  'submission_fee', 'submitted_at', 'updated_at', 'decision_date']
        read_only_fields = ['id', 'paper_id', 'author', 'ai_topics',
                            'ai_summary', 'ai_score', 'submitted_at']


class PaperCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Paper
        fields = ['title', 'abstract', 'keywords', 'track',
                  'co_authors', 'institution', 'file']