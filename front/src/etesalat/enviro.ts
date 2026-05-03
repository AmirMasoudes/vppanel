const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://localhost:8000";

const API_PREFIX = "/api";

const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_BASE_URL?.trim() || "ws://localhost:8000";

export const enviro = {
  apiBaseUrl: API_BASE_URL,
  apiPrefix: API_PREFIX,
  wsBaseUrl: WS_BASE_URL,
  endpoints: {
    orders: `${API_PREFIX}/orders/orders/`,
    payments: `${API_PREFIX}/orders/payments/`,
    users: `${API_PREFIX}/accounts/users/`,
    plans: `${API_PREFIX}/plans/plans/`,
    configs: `${API_PREFIX}/configs/configs/`,
    messages: `${API_PREFIX}/messages/messages/`,
  },
  ws: {
    ordersPath: process.env.NEXT_PUBLIC_WS_ORDERS_PATH?.trim() || "/ws/orders/",
  },
} as const;

export const resolveApiUrl = (path: string) =>
  `${enviro.apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;

export const resolveWsUrl = (path: string) =>
  `${enviro.wsBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
