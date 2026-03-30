from groq import Groq
from django.conf import settings
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.papers.models import Paper
from apps.schedule.models import ScheduleSlot


def get_conference_context(user):
    total_papers = Paper.objects.count()
    accepted = Paper.objects.filter(status='accepted').count()
    under_review = Paper.objects.filter(status='under_review').count()
    rejected = Paper.objects.filter(status='rejected').count()

    user_papers = []
    if user.role == 'author':
        for p in Paper.objects.filter(author=user):
            user_papers.append(
                f"- {p.title} (Status: {p.status}, ID: {p.paper_id})"
            )

    context = f"""You are an AI assistant for an Academic Conference Management System.

Conference Statistics:
- Total papers submitted: {total_papers}
- Accepted: {accepted}
- Under Review: {under_review}
- Rejected: {rejected}

Current User: {user.get_full_name()} (Role: {user.role}, Email: {user.email})"""

    if user_papers:
        context += f"\n\nUser's Papers:\n" + "\n".join(user_papers)

    context += """

You can help with:
- Paper submission status and process
- Review process information
- Conference schedule queries
- Payment information
- General conference FAQs

Be helpful, professional, and concise. Reply in the same language the user writes in."""

    return context


class ChatbotView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        message = request.data.get('message', '').strip()
        conversation_history = request.data.get('history', [])

        if not message:
            return Response(
                {'error': 'Message is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not settings.GROQ_API_KEY:
            return Response({
                'reply': 'AI chatbot abhi available nahi hai. Admin se contact karo.',
                'error': 'Groq API key not configured.'
            })

        try:
            client = Groq(api_key=settings.GROQ_API_KEY)

            system_context = get_conference_context(request.user)

            messages = [{"role": "system", "content": system_context}]

            # Last 10 messages history add karo
            for msg in conversation_history[-10:]:
                if msg.get('role') in ['user', 'assistant'] and msg.get('content'):
                    messages.append({
                        'role': msg['role'],
                        'content': msg['content']
                    })

            messages.append({"role": "user", "content": message})

            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                max_tokens=600,
                temperature=0.7,
            )

            reply = response.choices[0].message.content.strip()
            return Response({'reply': reply, 'success': True})

        except Exception as e:
            return Response({
                'reply': 'Sorry, kuch error hua. Thodi der baad try karo.',
                'error': str(e)
            })