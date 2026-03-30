from django.urls import path
from .views import ReviewListCreateView, ReviewDetailView, MyAssignmentsView, PaperReviewsView

urlpatterns = [
    path('', ReviewListCreateView.as_view(), name='reviews-list'),
    path('<int:pk>/', ReviewDetailView.as_view(), name='review-detail'),
    path('my-assignments/', MyAssignmentsView.as_view(), name='my-assignments'),
    path('paper/<int:paper_pk>/', PaperReviewsView.as_view(), name='paper-reviews'),
]