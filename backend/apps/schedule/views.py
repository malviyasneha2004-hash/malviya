import re
import json
from datetime import datetime, time
from groq import Groq
from django.conf import settings
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Room, ScheduleSlot
from .serializers import RoomSerializer, ScheduleSlotSerializer
from apps.papers.models import Paper


class RoomListCreateView(generics.ListCreateAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [permissions.IsAuthenticated]


class ScheduleListView(generics.ListAPIView):
    queryset = ScheduleSlot.objects.all()
    serializer_class = ScheduleSlotSerializer
    permission_classes = [permissions.IsAuthenticated]


class GenerateScheduleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Admin only.'},
                status=status.HTTP_403_FORBIDDEN
            )

        conference_date_str = request.data.get('conference_date', '2025-12-15')
        try:
            conference_date = datetime.strptime(
                conference_date_str, '%Y-%m-%d'
            ).date()
        except ValueError:
            return Response(
                {'error': 'Invalid date format. Use YYYY-MM-DD.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        accepted_papers = Paper.objects.filter(status='accepted')
        if not accepted_papers.exists():
            return Response(
                {'error': 'No accepted papers to schedule.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Rooms banao agar exist nahi karte
        rooms = Room.objects.all()
        if not rooms.exists():
            Room.objects.create(
                name='Hall A', capacity=200, location='Main Building'
            )
            Room.objects.create(
                name='Hall B', capacity=150, location='Main Building'
            )
            Room.objects.create(
                name='Hall C', capacity=100, location='Annex'
            )
            rooms = Room.objects.all()

        # Time slots
        time_slots = [
            (time(9, 0),  time(9, 30)),
            (time(9, 30),  time(10, 0)),
            (time(10, 0),  time(10, 30)),
            (time(10, 30), time(11, 0)),
            (time(11, 30), time(12, 0)),
            (time(12, 0),  time(12, 30)),
            (time(14, 0),  time(14, 30)),
            (time(14, 30), time(15, 0)),
            (time(15, 0),  time(15, 30)),
            (time(15, 30), time(16, 0)),
            (time(16, 30), time(17, 0)),
        ]

        room_list = list(rooms)
        papers_list = list(accepted_papers)

        # Purane slots delete karo
        ScheduleSlot.objects.filter(paper__in=papers_list).delete()

        created_slots = []
        slot_index = 0
        room_index = 0

        for paper in papers_list:
            if slot_index >= len(time_slots):
                slot_index = 0
                room_index = (room_index + 1) % len(room_list)

            start_t, end_t = time_slots[slot_index]
            room = room_list[room_index % len(room_list)]

            slot = ScheduleSlot.objects.create(
                paper=paper,
                room=room,
                date=conference_date,
                start_time=start_t,
                end_time=end_t,
                session_title=f"Session: {paper.track}",
                order=slot_index
            )
            created_slots.append(slot)
            slot_index += 1

        return Response({
            'message': f'Schedule generated for {len(created_slots)} papers.',
            'slots': ScheduleSlotSerializer(created_slots, many=True).data
        })