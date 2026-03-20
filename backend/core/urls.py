from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import KeywordViewSet, FlagViewSet, ScanViewSet

router = DefaultRouter()
router.register(r'keywords', KeywordViewSet, basename='keyword')
router.register(r'flags', FlagViewSet, basename='flag')
router.register(r'scan', ScanViewSet, basename='scan')

urlpatterns = [
    path('', include(router.urls)),
]
