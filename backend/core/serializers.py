from rest_framework import serializers
from .models import Keyword, ContentItem, Flag

class KeywordSerializer(serializers.ModelSerializer):
    class Meta:
        model = Keyword
        fields = ['id', 'name', 'created_at']

class ContentItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContentItem
        fields = ['id', 'title', 'source', 'body', 'last_updated', 'created_at']

class FlagSerializer(serializers.ModelSerializer):
    keyword_name = serializers.ReadOnlyField(source='keyword.name')
    content_item_title = serializers.ReadOnlyField(source='content_item.title')

    class Meta:
        model = Flag
        fields = [
            'id', 'keyword', 'keyword_name', 'content_item', 
            'content_item_title', 'score', 'status', 
            'created_at', 'updated_at'
        ]
