import { enviro } from "@/src/etesalat/enviro";
import type { OrderDto } from "@/src/etesalat/types";
import { xhr } from "@/src/etesalat/xhr";

export const fetchOrders = (signal?: AbortSignal) =>
  xhr<OrderDto[]>(enviro.endpoints.orders, { signal });
