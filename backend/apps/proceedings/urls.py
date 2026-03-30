from django.urls import path
from .views import GenerateProceedingsView, DownloadCertificateView

urlpatterns = [
    path('generate/', GenerateProceedingsView.as_view(), name='generate-proceedings'),
    path('certificate/<str:paper_id>/', DownloadCertificateView.as_view(), name='download-certificate'),
]