import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ProductImage } from "@/components/shared/product-image";
import { ChevronRightIcon, PackageIcon } from "@/components/ui/icons";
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
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-red-800">
            No se pudo cargar el pedido
          </h1>
          <p className="mt-2 text-sm text-red-700">
            Intenta nuevamente en unos segundos.
          </p>
          <Link
            href="/orders"
            className="mt-5 inline-flex rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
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
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">
          Inicio
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <Link href="/orders" className="transition hover:text-brand-600">
          Mis pedidos
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">
          Pedido #{order.id.slice(0, 8)}
        </span>
      </nav>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Pedido</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            #{order.id.slice(0, 8)}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusClassName(order.status)}`}
        >
          {getOrderStatusLabel(order.status)}
        </span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-bold tracking-tight text-slate-950">
              Productos del pedido
            </h2>
          </div>

          <ul className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-4 px-5 py-4"
              >
                <ProductImage
                  src={null}
                  alt={item.productName}
                  showLabel={false}
                  className="h-16 w-16 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-semibold text-slate-900">
                    {item.productName}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {formatCop(item.unitPrice)} c/u
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Cantidad: {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-slate-950">
                  {formatCop(item.subtotal)}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight text-slate-950">
              Resumen
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-600">Subtotal</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCop(order.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3 text-base">
                <dt className="font-bold text-slate-950">Total</dt>
                <dd className="font-bold text-slate-950">
                  {formatCop(order.total)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <PackageIcon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold text-slate-900">
                  Estado del pedido
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Tu pedido fue registrado y conserva los datos comerciales del
                  momento de la compra.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/orders"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            Volver a mis pedidos
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </main>
  );
}
