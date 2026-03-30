from rest_framework import serializers
from .models import Room, ScheduleSlot
from apps.papers.serializers import PaperSerializer


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = '__all__'


class ScheduleSlotSerializer(serializers.ModelSerializer):
    paper_detail = PaperSerializer(source='paper', read_only=True)
    room_detail = RoomSerializer(source='room', read_only=True)

    class Meta:
        model = ScheduleSlot
        fields = '__all__'