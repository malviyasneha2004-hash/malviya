from django.urls import path
from .views import CreatePaymentIntentView, PaymentListView

urlpatterns = [
    path('create-intent/', CreatePaymentIntentView.as_view(), name='create-payment'),
    path('list/', PaymentListView.as_view(), name='payment-list'),
]