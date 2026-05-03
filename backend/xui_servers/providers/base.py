from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any, Dict, Optional

from accounts.models import UsersModel
from plan.models import ConfingPlansModel
from xui_servers.models import UserConfig, XUIServer


@dataclass
class ProviderResult:
    success: bool
    message: str = ""
    payload: Optional[Dict[str, Any]] = None


class ProviderAdapter(ABC):
    def __init__(self, server: XUIServer):
        self.server = server

    @abstractmethod
    def provision_trial(self, user: UsersModel, protocol: str) -> ProviderResult:
        raise NotImplementedError

    @abstractmethod
    def provision_paid(
        self, user: UsersModel, plan: ConfingPlansModel, protocol: str
    ) -> ProviderResult:
        raise NotImplementedError

    @abstractmethod
    def deprovision(self, user_config: UserConfig) -> ProviderResult:
        raise NotImplementedError

    @abstractmethod
    def sync_inbounds(self) -> ProviderResult:
        raise NotImplementedError

    @abstractmethod
    def sync_usage(self, user_config: UserConfig) -> ProviderResult:
        raise NotImplementedError

    @abstractmethod
    def cleanup(self) -> ProviderResult:
        raise NotImplementedError
