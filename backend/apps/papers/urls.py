from django.urls import path
from .views import (
    PaperListCreateView, PaperDetailView,
    PaperStatusUpdateView, AssignReviewerView, AutoAssignReviewersView
)

urlpatterns = [
    path('', PaperListCreateView.as_view(), name='papers-list'),
    path('<int:pk>/', PaperDetailView.as_view(), name='paper-detail'),
    path('<int:pk>/status/', PaperStatusUpdateView.as_view(), name='paper-status'),
    path('<int:pk>/assign-reviewer/', AssignReviewerView.as_view(), name='assign-reviewer'),
    path('<int:pk>/auto-assign/', AutoAssignReviewersView.as_view(), name='auto-assign'),
]