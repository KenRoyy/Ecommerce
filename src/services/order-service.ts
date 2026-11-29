import { createClient } from "@/lib/supabase/server";

export type OrderStatus = "pending" | "confirmed" | "cancelled" | "refunded";

export type OrderSummary = {
  id: string;
  status: OrderStatus;
  subtotal: number;
  total: number;
  createdAt: string;
};

export type OrderItem = {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
};

export type OrderDetails = OrderSummary & {
  items: OrderItem[];
};

export class OrderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderError";
  }
}

const ORDER_ERROR_MESSAGES: Record<string, string> = {
  P1000: "Debes iniciar sesión para crear un pedido.",
  P1001: "La solicitud no es válida.",
  P1002: "No hay un carrito activo para confirmar.",
  P1003: "El carrito está vacío.",
  P1004: "Uno de los productos ya no está disponible.",
  P1005: "No hay existencias suficientes para completar el pedido.",
  P1006: "No se pudo crear el pedido. Intenta nuevamente.",
};

export async function createOrderFromCart(
  idempotencyKey: string,
): Promise<string> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("create_order_from_cart", {
    p_idempotency_key: idempotencyKey,
  });

  if (error) {
    const message = ORDER_ERROR_MESSAGES[error.code ?? ""];

    if (message) {
      throw new OrderError(message);
    }

    throw new Error("No se pudo crear el pedido.");
  }

  if (!data) {
    throw new Error("No se pudo crear el pedido.");
  }

  return data;
}

export async function listOrders(userId: string): Promise<OrderSummary[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select("id, status, subtotal, total, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("No se pudieron cargar los pedidos.");
  }

  if (!data) {
    return [];
  }

  return data.map((order) => ({
    id: order.id,
    status: order.status as OrderStatus,
    subtotal: order.subtotal,
    total: order.total,
    createdAt: order.created_at,
  }));
}

export async function getOrder(
  userId: string,
  orderId: string,
): Promise<OrderDetails | null> {
  const supabase = await createClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, status, subtotal, total, created_at")
    .eq("id", orderId)
    .eq("user_id", userId)
    .maybeSingle();

  if (orderError) {
    throw new Error("No se pudo cargar el pedido.");
  }

  if (!order) {
    return null;
  }

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select(
      "id, product_id, product_name, unit_price, quantity, subtotal",
    )
    .eq("order_id", orderId)
    .order("product_name", { ascending: true });

  if (itemsError) {
    throw new Error("No se pudieron cargar los productos del pedido.");
  }

  const orderDetails: OrderDetails = {
    id: order.id,
    status: order.status as OrderStatus,
    subtotal: order.subtotal,
    total: order.total,
    createdAt: order.created_at,
    items: (items ?? []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
  };

  return orderDetails;
}
