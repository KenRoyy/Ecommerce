import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ProductImage } from "@/components/shared/product-image";
import { CartIcon, PackageIcon, ShieldCheckIcon } from "@/components/ui/icons";
import { CartItemControls } from "@/features/cart/components/cart-item-controls";
import { CheckoutForm } from "@/features/orders/components/checkout-form";
import { requireUser } from "@/lib/auth/session";
import { formatCop } from "@/lib/utils/currency";
import { getCart } from "@/services/cart-service";
import type { CartSummary } from "@/services/cart-service";

export const metadata: Metadata = {
  title: "Carrito",
};

export const instant = false;

export default async function CartPage() {
  await connection();
  const user = await requireUser();

  let cart: CartSummary;

  try {
    cart = await getCart(user.id);
  } catch (error) {
    console.error("No se pudo cargar el carrito", error);

    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-3xl border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-red-800">
            No se pudo cargar el carrito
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

  if (cart.items.length === 0) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
          <Link href="/" className="transition hover:text-brand-600">
            Inicio
          </Link>
          <span className="mx-2 text-slate-300">/</span>
          <span className="font-medium text-slate-700">Carrito</span>
        </nav>

        <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <CartIcon className="h-8 w-8" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
            Tu carrito está vacío
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Explora el catálogo y agrega productos para comenzar tu compra.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Explorar catálogo
          </Link>
        </div>
      </main>
    );
  }

  const checkoutDisabled = cart.items.some(
    (item) => !item.isAvailable || !item.hasEnoughStock,
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">
          Inicio
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">Carrito</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Carrito de compras
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {cart.itemCount} {cart.itemCount === 1 ? "unidad" : "unidades"} en
            tu carrito
          </p>
        </div>
        <Link
          href="/products"
          className="text-sm font-semibold text-brand-600 transition hover:text-brand-700"
        >
          Seguir comprando
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="Productos en el carrito">
          <ul className="space-y-4">
            {cart.items.map((item) => (
              <li
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex gap-4">
                  <Link
                    href={item.productSlug ? `/products/${item.productSlug}` : "/products"}
                    className="shrink-0"
                  >
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.productName}
                      showLabel={false}
                      className="h-24 w-24 rounded-xl sm:h-28 sm:w-28"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        {item.productSlug ? (
                          <Link
                            href={`/products/${item.productSlug}`}
                            className="line-clamp-2 text-base font-semibold text-slate-900 transition hover:text-brand-600"
                          >
                            {item.productName}
                          </Link>
                        ) : (
                          <p className="line-clamp-2 text-base font-semibold text-slate-900">
                            {item.productName}
                          </p>
                        )}

                        <p className="mt-1 text-sm text-slate-500">
                          {item.unitPrice !== null
                            ? `${formatCop(item.unitPrice)} c/u`
                            : "Precio no disponible"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Cantidad: {item.quantity}
                        </p>

                        {!item.isAvailable ? (
                          <p className="mt-2 text-sm font-medium text-red-600">
                            Producto no disponible.
                          </p>
                        ) : !item.hasEnoughStock ? (
                          <p className="mt-2 text-sm font-medium text-red-600">
                            Solo hay {item.quantityAvailable ?? 0} unidades
                            disponibles.
                          </p>
                        ) : null}
                      </div>

                      <p className="text-lg font-bold tracking-tight text-slate-950">
                        {item.subtotal !== null ? formatCop(item.subtotal) : "—"}
                      </p>
                    </div>

                    <CartItemControls
                      itemId={item.id}
                      quantity={item.quantity}
                      maxQuantity={item.quantityAvailable}
                      disabled={!item.isAvailable || item.quantityAvailable === null}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight text-slate-950">
              Resumen del pedido
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-600">
                  Artículos ({cart.itemCount})
                </dt>
                <dd className="font-semibold text-slate-900">
                  {formatCop(cart.total)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-3 text-base">
                <dt className="font-bold text-slate-950">Total</dt>
                <dd className="font-bold text-slate-950">
                  {formatCop(cart.total)}
                </dd>
              </div>
            </dl>

            {cart.cartId ? (
              <div className="mt-6">
                <CheckoutForm
                  idempotencyKey={cart.cartId}
                  disabled={checkoutDisabled}
                />
              </div>
            ) : null}

            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">
              <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              Los precios y las existencias se verifican nuevamente en el
              servidor al confirmar el pedido.
            </p>
          </div>

          <Link
            href="/products"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            <PackageIcon className="h-4 w-4" />
            Seguir comprando
          </Link>
        </aside>
      </div>
    </main>
  );
}
