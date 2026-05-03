from __future__ import annotations

from django.utils import timezone

from xui_servers.models import UserConfig
from xui_servers.sui_managers import SUIInboundManager, SUIProvisionService

from .base import ProviderAdapter, ProviderResult


class SUIAdapter(ProviderAdapter):
    def provision_trial(self, user, protocol: str) -> ProviderResult:
        service = SUIProvisionService(self.server)
        user_config = service.provision_trial_config(user=user, protocol=protocol)
        if not user_config:
            return ProviderResult(False, "Failed to provision trial config on S-UI")
        return ProviderResult(True, payload={"user_config": user_config})

    def provision_paid(self, user, plan, protocol: str) -> ProviderResult:
        service = SUIProvisionService(self.server)
        user_config = service.provision_paid_config(user=user, plan=plan, protocol=protocol)
        if not user_config:
            return ProviderResult(False, "Failed to provision paid config on S-UI")
        return ProviderResult(True, payload={"user_config": user_config})

    def deprovision(self, user_config: UserConfig) -> ProviderResult:
        service = SUIProvisionService(self.server)
        ok = service.deprovision_config(user_config)
        if not ok:
            return ProviderResult(False, "Failed to deprovision S-UI config")
        return ProviderResult(True)

    def sync_inbounds(self) -> ProviderResult:
        inbound_manager = SUIInboundManager(self.server)
        count = inbound_manager.sync_inbounds()
        return ProviderResult(True, payload={"synced_count": count})

    def sync_usage(self, user_config: UserConfig) -> ProviderResult:
        service = SUIProvisionService(self.server)
        ok = service.sync_client_usage(user_config)
        if not ok:
            return ProviderResult(False, "Sync usage failed on S-UI")

        user_config.last_sync_at = timezone.now()
        user_config.sync_required = False
        user_config.save(update_fields=["last_sync_at", "sync_required"])
        return ProviderResult(True)

    def cleanup(self) -> ProviderResult:
        expired_users = 0
        traffic_exceeded = 0

        active_configs = UserConfig.objects.filter(server=self.server, is_active=True)
        service = SUIProvisionService(self.server)

        for config in active_configs:
            if config.is_expired():
                if service.deprovision_config(config):
                    expired_users += 1
                continue

        return ProviderResult(
            True,
            payload={
                "expired_users": expired_users,
                "traffic_exceeded": traffic_exceeded,
                "total_cleaned": expired_users + traffic_exceeded,
            },
        )
