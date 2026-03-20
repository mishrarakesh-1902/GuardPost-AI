from datetime import datetime
from django.utils import timezone
from .models import Keyword, ContentItem, Flag

class ScanService:
    @staticmethod
    def run_scan(mock_data=None):
        """
        Runs the scan against provided mock data or fetches from external source.
        Identifies keyword matches and applies scoring and suppression rules.
        """
        # 1. Ingest/Sync Content Items
        if mock_data is None:
            # Placeholder for external API integration
            mock_data = [
                {
                    "title": "Learn Django Fast",
                    "body": "Django is a powerful Python framework",
                    "source": "Blog A",
                    "last_updated": "2026-03-20T10:00:00Z"
                },
                {
                    "title": "Cooking Tips",
                    "body": "Best recipes for beginners",
                    "source": "Blog B",
                    "last_updated": "2026-03-20T10:00:00Z"
                },
                {
                    "title": "Automation with Python",
                    "body": "Python is great for automation and data pipelines",
                    "source": "News API",
                    "last_updated": "2026-03-20T12:00:00Z"
                }
            ]

        content_items = []
        for item in mock_data:
            obj, created = ContentItem.objects.update_or_create(
                title=item['title'],
                source=item['source'],
                defaults={
                    'body': item['body'],
                    'last_updated': item['last_updated']
                }
            )
            content_items.append(obj)

        # 2. Get all Keywords
        keywords = Keyword.objects.all()
        flags_created = 0

        # 3. Matching and Suppression Logic
        for keyword in keywords:
            kw_lower = keyword.name.lower()
            for item in content_items:
                score = 0
                title_lower = item.title.lower()
                body_lower = item.body.lower()

                # Scoring Logic
                if kw_lower == title_lower:
                    score = 100
                elif kw_lower in title_lower:
                    score = 70
                elif kw_lower in body_lower:
                    score = 40

                if score > 0:
                    # Check for suppression
                    existing_flag = Flag.objects.filter(keyword=keyword, content_item=item).first()
                    
                    if existing_flag:
                        # Existing flag logic
                        if existing_flag.status == 'irrelevant':
                            # Suppression Rule: Stay suppressed unless item changed after flag was marked irrelevant
                            # Assuming item.last_updated is ISO string from mock or datetime object
                            last_updated = item.last_updated
                            if isinstance(last_updated, str):
                                last_updated = datetime.fromisoformat(last_updated.replace('Z', '+00:00'))
                            
                            if not timezone.is_aware(last_updated):
                                last_updated = timezone.make_aware(last_updated)
                            
                            if last_updated > existing_flag.updated_at:
                                # Content changed, resurface it
                                existing_flag.status = 'pending'
                                existing_flag.score = score
                                existing_flag.save()
                                flags_created += 1
                        else:
                            # Update score if it's still pending or relevant
                            existing_flag.score = score
                            existing_flag.save()
                            flags_created += 1
                    else:
                        # Create new flag
                        Flag.objects.create(
                            keyword=keyword,
                            content_item=item,
                            score=score,
                            status='pending'
                        )
                        flags_created += 1

        return flags_created
