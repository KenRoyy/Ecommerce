import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { formatCop } from "@/lib/utils/currency";
import { getCart } from "@/services/cart-service";
import type { CartSummary } from "@/services/cart-service";
import { CartItemControls } from "@/features/cart/components/cart-item-controls";
import { CheckoutForm } from "@/features/orders/components/checkout-form";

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
      <main className="flex flex-1 flex-col items-center px-6 py-16">
        <div className="w-full max-w-4xl space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight">Carrito</h1>
          <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            No se pudo cargar el carrito. Intenta nuevamente.
          </p>
          <Link href="/products" className="text-sm text-zinc-600 underline">
            Volver al catálogo
          </Link>
        </div>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return (
      <main className="flex flex-1 flex-col items-center px-6 py-16">
        <div className="w-full max-w-4xl space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight">Carrito</h1>
          <p className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-zinc-600">
            Tu carrito está vacío.
          </p>
          <Link href="/products" className="text-sm text-zinc-600 underline">
            Explorar el catálogo
          </Link>
        </div>
      </main>
    );
  }

  const checkoutDisabled = cart.items.some(
    (item) => !item.isAvailable || !item.hasEnoughStock,
  );

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Carrito</h1>
            <p className="mt-1 text-sm text-zinc-600">
              {cart.itemCount} {cart.itemCount === 1 ? "unidad" : "unidades"}
            </p>
          </div>
          <Link href="/products" className="text-sm text-zinc-600 underline">
            Seguir comprando
          </Link>
        </div>

        <ul className="space-y-4">
          {cart.items.map((item) => (
            <li
              key={item.id}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  {item.productSlug ? (
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="text-lg font-semibold text-zinc-900 underline"
                    >
                      {item.productName}
                    </Link>
                  ) : (
                    <p className="text-lg font-semibold text-zinc-900">
                      {item.productName}
                    </p>
                  )}
                  <p className="text-sm text-zinc-600">
                    {item.unitPrice !== null
                      ? `${formatCop(item.unitPrice)} c/u`
                      : "Precio no disponible"}
                  </p>
                  <p className="text-sm text-zinc-600">
                    Cantidad: {item.quantity}
                  </p>
                  {!item.isAvailable ? (
                    <p className="text-sm text-red-600">
                      Producto no disponible.
                    </p>
                  ) : !item.hasEnoughStock ? (
                    <p className="text-sm text-red-600">
                      Solo hay {item.quantityAvailable ?? 0} unidades disponibles.
                    </p>
                  ) : null}
                </div>
                <p className="text-lg font-semibold text-zinc-900">
                  {item.subtotal !== null ? formatCop(item.subtotal) : "—"}
                </p>
              </div>

              <CartItemControls
                itemId={item.id}
                quantity={item.quantity}
                maxQuantity={item.quantityAvailable}
                disabled={!item.isAvailable || item.quantityAvailable === null}
              />
            </li>
          ))}
        </ul>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <p className="text-lg font-semibold text-zinc-900">Total</p>
            <p className="text-2xl font-semibold text-zinc-900">
              {formatCop(cart.total)}
            </p>
          </div>
          <p className="mt-2 text-sm text-zinc-600">
            Los precios se verifican nuevamente en el servidor al crear el
            pedido.
          </p>
        </div>

        {cart.cartId ? (
          <CheckoutForm idempotencyKey={cart.cartId} disabled={checkoutDisabled} />
        ) : null}
      </div>
    </main>
  );
}
