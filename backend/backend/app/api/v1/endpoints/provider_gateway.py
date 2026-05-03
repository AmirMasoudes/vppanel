"""
Internal provider gateway endpoints (x-ui / 3x-ui).
These endpoints are designed for service-to-service usage.
"""
from fastapi import APIRouter

from app.core.config import settings

router = APIRouter()


@router.get("/health")
async def provider_gateway_health():
    return {
        "mode": "internal-provider-gateway",
        "enabled": settings.INTERNAL_PROVIDER_GATEWAY_MODE,
        "legacy_domain_endpoints_enabled": settings.ENABLE_LEGACY_DOMAIN_ENDPOINTS,
    }
