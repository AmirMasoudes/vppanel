import { enviro, resolveWsUrl } from "@/src/etesalat/enviro";

type SocketHandlers<T> = {
  onMessage: (data: T) => void;
  onError?: (errorMessage: string) => void;
};

export function connectOrdersSocket<T>({
  onMessage,
  onError,
}: SocketHandlers<T>): (() => void) | null {
  if (typeof window === "undefined") {
    return null;
  }

  const ws = new WebSocket(resolveWsUrl(enviro.ws.ordersPath));

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data) as T;
      onMessage(data);
    } catch {
      onError?.("پیام وب سوکت معتبر نبود.");
    }
  };

  ws.onerror = () => {
    onError?.("ارتباط وب سوکت با خطا مواجه شد.");
  };

  return () => {
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
      ws.close();
    }
  };
}
