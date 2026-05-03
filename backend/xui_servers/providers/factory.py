from xui_servers.models import XUIServer

from .base import ProviderAdapter
from .sui_adapter import SUIAdapter
from .xui_adapter import XUIAdapter


def get_provider_adapter(server: XUIServer) -> ProviderAdapter:
    if server.server_type == "sui":
        return SUIAdapter(server)
    return XUIAdapter(server)
