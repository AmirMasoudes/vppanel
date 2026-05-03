#!/usr/bin/env python3
"""
Unified connectivity checker for services stack.
Checks: Django DB, Redis, Telegram tokens, and X-UI/S-UI panel connectivity.
"""

import os
import sys
from pathlib import Path

import django


BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.conf import settings
from django.db import connections
from django.db.utils import OperationalError

from xui_servers.models import XUIServer
from xui_servers.providers import get_provider_adapter


def check_database() -> bool:
    try:
        connections["default"].cursor()
        print("DB: OK")
        return True
    except OperationalError as exc:
        print(f"DB: FAIL - {exc}")
        return False


def check_redis() -> bool:
    try:
        import redis

        client = redis.Redis.from_url(settings.CELERY_BROKER_URL)
        client.ping()
        print("Redis: OK")
        return True
    except Exception as exc:
        print(f"Redis: FAIL - {exc}")
        return False


def check_bot_tokens() -> bool:
    ok = True
    if not getattr(settings, "ADMIN_BOT_TOKEN", ""):
        print("AdminBotToken: FAIL - missing ADMIN_BOT_TOKEN")
        ok = False
    else:
        print("AdminBotToken: OK")

    if not getattr(settings, "USER_BOT_TOKEN", ""):
        print("UserBotToken: FAIL - missing USER_BOT_TOKEN")
        ok = False
    else:
        print("UserBotToken: OK")
    return ok


def check_panels() -> bool:
    ok = True
    servers = XUIServer.objects.filter(is_active=True)
    if not servers.exists():
        print("Panels: WARN - no active XUIServer in database")
        return False

    for server in servers:
        try:
            adapter = get_provider_adapter(server)
            result = adapter.sync_inbounds()
            if result.success:
                synced = (result.payload or {}).get("synced_count", 0)
                print(f"Panel[{server.name}/{server.server_type}]: OK (synced={synced})")
            else:
                print(
                    f"Panel[{server.name}/{server.server_type}]: FAIL - {result.message}"
                )
                ok = False
        except Exception as exc:
            print(f"Panel[{server.name}/{server.server_type}]: FAIL - {exc}")
            ok = False
    return ok


def main() -> int:
    print("=== Connectivity Check ===")
    results = [
        check_database(),
        check_redis(),
        check_bot_tokens(),
        check_panels(),
    ]
    all_ok = all(results)
    print("==========================")
    print("Overall:", "OK" if all_ok else "HAS_ISSUES")
    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
