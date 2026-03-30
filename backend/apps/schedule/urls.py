from django.urls import path
from .views import RoomListCreateView, ScheduleListView, GenerateScheduleView

urlpatterns = [
    path('', ScheduleListView.as_view(), name='schedule-list'),
    path('rooms/', RoomListCreateView.as_view(), name='rooms-list'),
    path('generate/', GenerateScheduleView.as_view(), name='generate-schedule'),
]