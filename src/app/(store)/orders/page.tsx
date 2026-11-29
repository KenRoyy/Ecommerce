import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { formatCop } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/date";
import { getOrderStatusClassName, getOrderStatusLabel } from "@/features/orders/status";
import { listOrders, type OrderSummary } from "@/services/order-service";

export const metadata: Metadata = {
  title: "Mis pedidos",
};

export const instant = false;

export default async function OrdersPage() {
  await connection();
  const user = await requireUser();

  let orders: OrderSummary[];

  try {
    orders = await listOrders(user.id);
  } catch (error) {
    console.error("No se pudieron cargar los pedidos", error);

    return (
      <main className="flex flex-1 flex-col items-center px-6 py-16">
        <div className="w-full max-w-4xl space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight">Mis pedidos</h1>
          <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            No se pudieron cargar los pedidos. Intenta nuevamente.
          </p>
          <Link href="/products" className="text-sm text-zinc-600 underline">
            Volver al catálogo
          </Link>
        </div>
      </main>
    );
  }

  if (orders.length === 0) {
    return (
      <main className="flex flex-1 flex-col items-center px-6 py-16">
        <div className="w-full max-w-4xl space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight">Mis pedidos</h1>
          <p className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-zinc-600">
            Todavía no tienes pedidos.
          </p>
          <Link href="/products" className="text-sm text-zinc-600 underline">
            Explorar el catálogo
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Mis pedidos</h1>
            <p className="mt-1 text-sm text-zinc-600">
              {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
            </p>
          </div>
          <Link href="/products" className="text-sm text-zinc-600 underline">
            Seguir comprando
          </Link>
        </div>

        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="block rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-lg font-semibold text-zinc-900">
                      Pedido #{order.id.slice(0, 8)}
                    </p>
                    <p className="text-sm text-zinc-600">
                      {formatDateTime(order.createdAt)}
                    </p>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusClassName(order.status)}`}
                    >
                      {getOrderStatusLabel(order.status)}
                    </span>
                  </div>
                  <p className="text-lg font-semibold text-zinc-900">
                    {formatCop(order.total)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
