# Hybrid Gateway Runbook

این سند مسیر canonical برای اجرای معماری هیبرید را مشخص می‌کند.

## 1) نقش سرویس‌ها

- Django (`services/`) هسته اصلی دامنه است:
  - کاربران، سفارش‌ها، پلن‌ها، کانفیگ‌ها
  - orchestration تسک‌ها و provisioning
- FastAPI (`services/backend/`) به‌عنوان gateway داخلی provider استفاده می‌شود.
  - endpoint داخلی: `/api/v1/provider/health`
  - endpointهای legacy دامنه‌ای قابل غیرفعال‌سازی با تنظیمات هستند.

## 2) هسته مشترک x-ui / 3x-ui

لایه مشترک provider در مسیر زیر قرار دارد:

- `xui_servers/providers/base.py`
- `xui_servers/providers/factory.py`
- `xui_servers/providers/xui_adapter.py`
- `xui_servers/providers/sui_adapter.py`

تمام مسیرهای اصلی provisioning/sync/cleanup باید از `get_provider_adapter(server)` عبور کنند.

## 3) تنظیمات FastAPI برای مهاجرت تدریجی

در `backend/app/core/config.py`:

- `INTERNAL_PROVIDER_GATEWAY_MODE=true`
- `ENABLE_LEGACY_DOMAIN_ENDPOINTS=true` (برای backward compatibility)

بعد از کامل‌شدن مهاجرت، مقدار `ENABLE_LEGACY_DOMAIN_ENDPOINTS` را `false` کنید.

## 4) مسیر اجرای canonical

### Django + Celery

```bash
python manage.py migrate
python manage.py runserver
celery -A config worker -l info
celery -A config beat -l info
```

### Bot

```bash
python run_bot.py --user
python run_bot.py --admin
```

یا مستقیم:

```bash
python bot/user_bot.py
python bot/admin_bot.py
```

### FastAPI internal gateway

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

## 5) Smoke checks

- Python compile check:
  - `python -m py_compile ...` (روی فایل‌های تغییر کرده)
- Health check داخلی FastAPI:
  - `GET /api/v1/provider/health`
- تسک‌های Django:
  - `sync_server_stats`, `sync_client_usage`, `cleanup_expired_and_overused`

