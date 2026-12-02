import type { OrderStatus } from "@/services/order-service";

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
};

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  confirmed:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
  cancelled: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
  refunded: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
};

export function getOrderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABELS[status];
}

export function getOrderStatusClassName(status: OrderStatus): string {
  return ORDER_STATUS_STYLES[status];
}
