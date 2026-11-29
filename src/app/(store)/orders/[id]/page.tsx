import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { formatCop } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/date";
import { isValidUuid } from "@/lib/validations/uuid";
import { getOrder, type OrderDetails } from "@/services/order-service";
import {
  getOrderStatusClassName,
  getOrderStatusLabel,
} from "@/features/orders/status";

export const metadata: Metadata = {
  title: "Pedido",
};

export const instant = false;

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderPage({ params }: OrderPageProps) {
  await connection();
  const user = await requireUser();
  const { id } = await params;

  if (!isValidUuid(id)) {
    notFound();
  }

  let order: OrderDetails | null = null;

  try {
    order = await getOrder(user.id, id);
  } catch (error) {
    console.error("No se pudo cargar el pedido", error);

    return (
      <main className="flex flex-1 flex-col items-center px-6 py-16">
        <div className="w-full max-w-4xl space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight">Pedido</h1>
          <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            No se pudo cargar el pedido. Intenta nuevamente.
          </p>
          <Link href="/orders" className="text-sm text-zinc-600 underline">
            Volver a mis pedidos
          </Link>
        </div>
      </main>
    );
  }

  if (!order) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-600">Pedido</p>
            <h1 className="text-3xl font-semibold tracking-tight">
              #{order.id.slice(0, 8)}
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              {formatDateTime(order.createdAt)}
            </p>
          </div>
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusClassName(order.status)}`}
          >
            {getOrderStatusLabel(order.status)}
          </span>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-zinc-900">
            Productos
          </h2>
          <ul className="mt-4 divide-y divide-zinc-200">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="space-y-1">
                  <p className="font-medium text-zinc-900">{item.productName}</p>
                  <p className="text-sm text-zinc-600">
                    {formatCop(item.unitPrice)} c/u
                  </p>
                  <p className="text-sm text-zinc-600">
                    Cantidad: {item.quantity}
                  </p>
                </div>
                <p className="font-medium text-zinc-900">
                  {formatCop(item.subtotal)}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-zinc-200 pt-4">
            <p className="text-lg font-semibold text-zinc-900">
              Subtotal
            </p>
            <p className="text-lg font-semibold text-zinc-900">
              {formatCop(order.subtotal)}
            </p>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4">
            <p className="text-lg font-semibold text-zinc-900">Total</p>
            <p className="text-lg font-semibold text-zinc-900">
              {formatCop(order.total)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/orders" className="text-sm font-medium text-zinc-900 underline">
            Mis pedidos
          </Link>
          <Link href="/products" className="text-sm font-medium text-zinc-900 underline">
            Seguir comprando
          </Link>
        </div>
      </div>
    </main>
  );
}
