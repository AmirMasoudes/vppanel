#!/usr/bin/env python3
"""
بررسی وضعیت inbound ها در سیستم
"""

import os
import sys
import django
from django.conf import settings

# تنظیم Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

def check_inbounds():
    """بررسی inbound ها"""
    from xui_servers.models import XUIServer, XUIInbound
    from xui_servers.providers import get_provider_adapter
    
    print("🔍 بررسی وضعیت inbound ها...")
    print("=" * 50)
    
    # بررسی سرورهای فعال
    active_servers = XUIServer.objects.filter(is_active=True)
    print(f"📊 تعداد سرورهای فعال: {active_servers.count()}")
    
    for server in active_servers:
        print(f"\n🖥️ سرور: {server.name}")
        print(f"   🌐 آدرس: {server.host}:{server.port}")
        print(f"   🔧 مسیر: {server.web_base_path}")
        
        # بررسی inbound های موجود در دیتابیس
        db_inbounds = XUIInbound.objects.filter(server=server)
        print(f"   📦 Inbound های دیتابیس: {db_inbounds.count()}")
        
        for inbound in db_inbounds:
            print(f"      - {inbound.remark} (ID: {inbound.xui_inbound_id}, Protocol: {inbound.protocol})")
        
        # تست اتصال به X-UI API
        try:
            provider = get_provider_adapter(server)
            print(f"   🔗 ایجاد ProviderAdapter: ✅")

            # همگام‌سازی inbound ها
            sync_result = provider.sync_inbounds()
            synced_count = sync_result.payload.get("synced_count", 0) if sync_result.payload else 0
            print(f"   🔄 همگام‌سازی inbound ها: {synced_count}")
            
            # بررسی دوباره پس از همگام‌سازی
            db_inbounds_after = XUIInbound.objects.filter(server=server)
            print(f"   📦 Inbound های جدید: {db_inbounds_after.count()}")
            
            # یافتن بهترین inbound
            best_inbound = XUIInbound.objects.filter(
                server=server,
                protocol="vless",
                is_active=True,
            ).order_by("current_clients").first()
            if best_inbound:
                print(f"   ✅ بهترین inbound: {best_inbound.remark} (ID: {best_inbound.xui_inbound_id})")
            else:
                print(f"   ❌ هیچ inbound مناسبی یافت نشد")
                first_inbound = XUIInbound.objects.filter(server=server, is_active=True).first()
                if first_inbound:
                    print(f"   📋 اولین inbound موجود: {first_inbound.remark}")
                else:
                    print(f"   ❌ هیچ inbound اصلاً یافت نشد")
        
        except Exception as e:
            print(f"   ❌ خطا در اتصال به X-UI: {e}")
    
    print("\n" + "=" * 50)
    print("✅ بررسی تکمیل شد")

def create_sample_inbound():
    """ایجاد inbound نمونه برای تست"""
    from xui_servers.models import XUIServer, XUIInbound
    
    try:
        server = XUIServer.objects.filter(is_active=True).first()
        if not server:
            print("❌ هیچ سرور فعالی یافت نشد")
            return
        
        # ایجاد inbound نمونه
        sample_inbound, created = XUIInbound.objects.get_or_create(
            server=server,
            xui_inbound_id=1,
            defaults={
                'remark': 'vless-reality',
                'protocol': 'vless',
                'port': 443,
                'stream_settings': {"network": "tcp"},
                'sniffing_settings': {"enabled": True},
                'is_active': True
            }
        )
        
        if created:
            print(f"✅ Inbound نمونه ایجاد شد: {sample_inbound.remark}")
        else:
            print(f"✅ Inbound موجود است: {sample_inbound.remark}")
            
        return sample_inbound
        
    except Exception as e:
        print(f"❌ خطا در ایجاد inbound نمونه: {e}")
        return None

if __name__ == "__main__":
    print("🚀 شروع بررسی inbound ها...")
    check_inbounds()
    
    print("\n🔧 ایجاد inbound نمونه...")
    create_sample_inbound()
    
    print("\n🔍 بررسی مجدد...")
    check_inbounds()
