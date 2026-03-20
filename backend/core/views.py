from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Keyword, Flag, ContentItem
from .serializers import KeywordSerializer, FlagSerializer, ContentItemSerializer
from .services import ScanService

class KeywordViewSet(viewsets.ModelViewSet):
    queryset = Keyword.objects.all()
    serializer_class = KeywordSerializer

class FlagViewSet(viewsets.ModelViewSet):
    queryset = Flag.objects.all()
    serializer_class = FlagSerializer

    def partial_update(self, request, *args, **kwargs):
        """
        Custom partial update to handle the status update specifically.
        """
        instance = self.get_object()
        new_status = request.data.get('status')
        if new_status in ['pending', 'relevant', 'irrelevant']:
            instance.status = new_status
            instance.save()
            return Response(self.get_serializer(instance).data)
        return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)

class ScanViewSet(viewsets.ViewSet):
    """
    ViewSet to handle triggering scans.
    """
    def create(self, request):
        flags_count = ScanService.run_scan()
        return Response({
            "message": "Scan completed",
            "flags_found": flags_count
        }, status=status.HTTP_201_CREATED)
