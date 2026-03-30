from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'


class CreatePaymentIntentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            payment_type = request.data.get(
                'payment_type', 'registration_fee'
            )
            amount = 50.00  # $50

            # Demo payment — no gateway needed
            payment = Payment.objects.create(
                user=request.user,
                payment_type=payment_type,
                amount=amount,
                currency='USD',
                status='completed',
                stripe_payment_intent_id=f'demo_{request.user.id}_{timezone.now().timestamp()}',
                completed_at=timezone.now(),
            )

            # Payment confirmation email
            try:
                from django.core.mail import send_mail
                from django.conf import settings
                send_mail(
                    subject='💳 Payment Confirmed — AI Conference',
                    message=f"""
Dear {request.user.full_name},

Your payment has been confirmed!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💳 PAYMENT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Payment ID   : {payment.id}
Amount       : ${amount}
Type         : {payment_type.replace('_', ' ').title()}
Status       : COMPLETED ✅
Date         : {timezone.now().strftime('%B %d, %Y')}

Thank you for registering!

Login: http://localhost:3000

Best regards,
AI Conference Organizer System
                    """,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[request.user.email],
                    fail_silently=True,
                )
            except Exception as e:
                print(f"Payment email error: {e}")

            return Response({
                'success': True,
                'payment_id': payment.id,
                'amount': amount,
                'status': 'completed',
                'message': 'Payment successful!',
            })

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class PaymentListView(generics.ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return Payment.objects.all()
        return Payment.objects.filter(user=self.request.user)