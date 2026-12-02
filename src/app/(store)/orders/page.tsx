import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ChevronRightIcon, PackageIcon } from "@/components/ui/icons";
import { requireUser } from "@/lib/auth/session";
import { formatCop } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/date";
import {
  getOrderStatusClassName,
  getOrderStatusLabel,
} from "@/features/orders/status";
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
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-red-800">
            No se pudieron cargar los pedidos
          </h1>
          <p className="mt-2 text-sm text-red-700">
            Intenta nuevamente en unos segundos.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Volver al catálogo
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">
          Inicio
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">Mis pedidos</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Mis pedidos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
          </p>
        </div>
        <Link
          href="/products"
          className="text-sm font-semibold text-brand-600 transition hover:text-brand-700"
        >
          Seguir comprando
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <PackageIcon className="h-8 w-8" />
          </span>
          <p className="mt-5 text-xl font-bold tracking-tight text-slate-950">
            Todavía no tienes pedidos
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Cuando confirmes tu primer pedido, aparecerá aquí.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-lg font-bold tracking-tight text-slate-950">
                        Pedido #{order.id.slice(0, 8)}
                      </p>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getOrderStatusClassName(order.status)}`}
                      >
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Total</p>
                      <p className="text-lg font-bold text-slate-950">
                        {formatCop(order.total)}
                      </p>
                    </div>
                    <ChevronRightIcon className="h-5 w-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
