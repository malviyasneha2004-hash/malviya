from django.db import models
from apps.papers.models import Paper


class Room(models.Model):
    name = models.CharField(max_length=100)
    capacity = models.IntegerField(default=100)
    location = models.CharField(max_length=255, blank=True)

    class Meta:
        db_table = 'rooms'

    def __str__(self):
        return self.name


class ScheduleSlot(models.Model):
    paper = models.OneToOneField(Paper, on_delete=models.CASCADE, related_name='schedule_slot')
    room = models.ForeignKey(Room, on_delete=models.SET_NULL, null=True, related_name='slots')
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    session_title = models.CharField(max_length=255, blank=True)
    is_keynote = models.BooleanField(default=False)
    order = models.IntegerField(default=0)

    class Meta:
        db_table = 'schedule_slots'
        ordering = ['date', 'start_time', 'order']

    def __str__(self):
        return f"{self.paper.paper_id} - {self.date} {self.start_time}"