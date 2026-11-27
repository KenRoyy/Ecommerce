import Link from "next/link";
import type { CatalogProduct } from "@/services/product-service";
import { formatCop } from "@/lib/utils/currency";

type ProductCardProps = {
  product: CatalogProduct;
};

export function ProductCard({ product }: ProductCardProps) {
  const availability =
    product.quantity_available === null
      ? "Disponibilidad no informada"
      : product.quantity_available > 0
        ? "Disponible"
        : "Agotado";

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex h-44 items-center justify-center rounded-xl bg-zinc-100 p-4 text-center">
        {product.image_url ? (
          // Imagen de producto; se mantiene simple para no requerir dominios externas.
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
      <div className="mt-4 space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          {product.is_active ? "Activo" : "Inactivo"}
        </p>
        {product.is_active ? (
          <Link
            href={`/products/${product.slug}`}
            className="block text-lg font-semibold text-zinc-900 underline"
          >
            {product.name}
          </Link>
        ) : (
          <h2 className="text-lg font-semibold text-zinc-900">{product.name}</h2>
        )}
        <p className="text-sm text-zinc-600">{product.description}</p>
        <p className="text-base font-semibold text-zinc-900">
          {formatCop(product.price)}
        </p>
        <p
          className={`text-sm ${product.quantity_available === 0 ? "text-red-600" : "text-emerald-700"}`}
        >
          {availability}
        </p>
      </div>
    </article>
  );
}
