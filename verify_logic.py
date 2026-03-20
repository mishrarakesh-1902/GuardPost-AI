import os
import django
import sys
from datetime import datetime, timedelta
from django.utils import timezone

# Set up Django environment
sys.path.append(os.path.join(os.getcwd(), 'backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.models import Keyword, ContentItem, Flag
from core.services import ScanService

def test_suppression():
    print("--- Starting Suppression Logic Verification ---")
    
    # 1. Setup
    Keyword.objects.all().delete()
    ContentItem.objects.all().delete()
    Flag.objects.all().delete()
    
    kw = Keyword.objects.create(name="django")
    print(f"Created keyword: {kw.name}")
    
    # 2. First Scan
    print("Running first scan...")
    count = ScanService.run_scan()
    flag = Flag.objects.get(keyword=kw, content_item__title="Learn Django Fast")
    print(f"Scan found {count} matches. Flag 1 status: {flag.status}")
    
    # 3. Mark Irrelevant
    flag.status = 'irrelevant'
    flag.save()
    print("Marked flag as 'irrelevant'.")
    
    # 4. Second Scan (Should stay suppressed)
    print("Running second scan (should stay suppressed)...")
    ScanService.run_scan()
    flag.refresh_from_db()
    print(f"Flag status after second scan: {flag.status} (Expected: irrelevant)")
    
    # 5. Content Update
    item = flag.content_item
    item.last_updated = timezone.now() + timedelta(hours=1)
    item.save()
    print(f"Updated content item last_updated to: {item.last_updated}")
    
    # 6. Third Scan (Should resurface)
    print("Running third scan (should resurface)...")
    ScanService.run_scan()
    flag.refresh_from_db()
    print(f"Flag status after third scan: {flag.status} (Expected: pending)")
    
    print("--- Verification Complete ---")

if __name__ == "__main__":
    test_suppression()
