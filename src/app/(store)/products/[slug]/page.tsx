import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProductBySlug } from "@/services/product-service";

export const metadata: Metadata = {
  title: "Producto",
};

export const instant = false;

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const formattedPrice = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
  }).format(product.price);

  const availability =
    product.quantity_available === null
      ? "Disponibilidad no informada"
      : product.quantity_available > 0
        ? "Disponible"
        : "Agotado";

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-3xl space-y-6">
        <Link href="/products" className="text-sm text-zinc-600 underline">
          ← Volver al catálogo
        </Link>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex h-72 items-center justify-center rounded-xl bg-zinc-100 p-6 text-center">
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full rounded-xl object-cover"
              />
            ) : (
              <span className="text-sm font-medium text-zinc-500">Sin imagen</span>
            )}
          </div>

          <div className="mt-6 space-y-4">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              {product.is_active ? "Activo" : "Inactivo"}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
              {product.name}
            </h1>
            <p className="text-zinc-600">{product.description}</p>
            <p className="text-2xl font-semibold text-zinc-900">{formattedPrice}</p>
            <p
              className={`text-sm ${product.quantity_available === 0 ? "text-red-600" : "text-emerald-700"}`}
            >
              {availability}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
