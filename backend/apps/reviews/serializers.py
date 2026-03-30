from rest_framework import serializers
from .models import Review, ReviewAssignment
from apps.papers.serializers import PaperSerializer
from apps.users.serializers import UserSerializer


class ReviewAssignmentSerializer(serializers.ModelSerializer):
    paper_detail = PaperSerializer(source='paper', read_only=True)
    reviewer_detail = UserSerializer(source='reviewer', read_only=True)

    class Meta:
        model = ReviewAssignment
        fields = ['id', 'paper', 'paper_detail', 'reviewer', 'reviewer_detail',
                  'assigned_at', 'deadline', 'is_completed']


class ReviewSerializer(serializers.ModelSerializer):
    paper_detail = PaperSerializer(source='paper', read_only=True)
    reviewer_detail = UserSerializer(source='reviewer', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'assignment', 'paper', 'paper_detail', 'reviewer',
                  'reviewer_detail', 'originality', 'methodology', 'clarity',
                  'contribution', 'overall_score', 'recommendation', 'comments',
                  'confidential_comments', 'ai_recommendation', 'ai_reasoning',
                  'submitted_at']
        read_only_fields = ['overall_score', 'ai_recommendation', 'ai_reasoning', 'submitted_at']


class ReviewCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['assignment', 'paper', 'originality', 'methodology',
                  'clarity', 'contribution', 'recommendation',
                  'comments', 'confidential_comments']