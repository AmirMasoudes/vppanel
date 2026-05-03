"""
API v1 router
"""
from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    users,
    servers,
    configs,
    orders,
    tickets,
    finance,
    provider_gateway,
)
from app.core.config import settings

api_router = APIRouter()

# Core endpoints
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(servers.router, prefix="/servers", tags=["Servers"])
api_router.include_router(tickets.router, prefix="/tickets", tags=["Tickets"])
api_router.include_router(finance.router, prefix="/finance", tags=["Finance"])
api_router.include_router(
    provider_gateway.router,
    prefix="/provider",
    tags=["InternalProviderGateway"],
)

# Legacy business endpoints (kept for gradual migration)
if settings.ENABLE_LEGACY_DOMAIN_ENDPOINTS:
    api_router.include_router(users.router, prefix="/users", tags=["UsersLegacy"])
    api_router.include_router(configs.router, prefix="/configs", tags=["ConfigsLegacy"])
    api_router.include_router(orders.router, prefix="/orders", tags=["OrdersLegacy"])

