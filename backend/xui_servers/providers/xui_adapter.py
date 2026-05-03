from __future__ import annotations

from django.utils import timezone

from plan.models import ConfingPlansModel
from xui_servers.enhanced_api_models import XUIAutoManager, XUIClientManager, XUIInboundManager
from xui_servers.models import UserConfig

from .base import ProviderAdapter, ProviderResult


class XUIAdapter(ProviderAdapter):
    def provision_trial(self, user, protocol: str) -> ProviderResult:
        inbound_manager = XUIInboundManager(self.server)
        inbound = inbound_manager.find_best_inbound(protocol)
        if not inbound:
            inbound_manager.sync_inbounds()
            inbound = inbound_manager.find_best_inbound(protocol)
        if not inbound:
            return ProviderResult(False, "No available inbound")

        client_manager = XUIClientManager(self.server)
        user_config = client_manager.create_trial_config_sync(user=user, inbound=inbound)
        if not user_config:
            return ProviderResult(False, "Failed to provision trial config on X-UI")
        return ProviderResult(True, payload={"user_config": user_config})

    def provision_paid(self, user, plan: ConfingPlansModel, protocol: str) -> ProviderResult:
        inbound_manager = XUIInboundManager(self.server)
        inbound = inbound_manager.find_best_inbound(protocol)
        if not inbound:
            inbound_manager.sync_inbounds()
            inbound = inbound_manager.find_best_inbound(protocol)
        if not inbound:
            return ProviderResult(False, "No available inbound")

        client_manager = XUIClientManager(self.server)
        user_config = client_manager.create_user_config_sync(user=user, plan=plan, inbound=inbound)
        if not user_config:
            return ProviderResult(False, "Failed to provision paid config on X-UI")
        return ProviderResult(True, payload={"user_config": user_config})

    def deprovision(self, user_config: UserConfig) -> ProviderResult:
        client_manager = XUIClientManager(self.server)
        ok = client_manager.delete_user_config(user_config)
        if not ok:
            return ProviderResult(False, "Failed to deprovision X-UI config")
        return ProviderResult(True)

    def sync_inbounds(self) -> ProviderResult:
        inbound_manager = XUIInboundManager(self.server)
        count = inbound_manager.sync_inbounds()
        return ProviderResult(True, payload={"synced_count": count})

    def sync_usage(self, user_config: UserConfig) -> ProviderResult:
        # Legacy X-UI usage sync is limited; mark last sync as best-effort.
        user_config.last_sync_at = timezone.now()
        user_config.sync_required = False
        user_config.save(update_fields=["last_sync_at", "sync_required"])
        return ProviderResult(True)

    def cleanup(self) -> ProviderResult:
        auto_manager = XUIAutoManager(self.server)
        result = auto_manager.run_cleanup()
        return ProviderResult(True, payload=result)
