import Link from "next/link";
import { ProductImage } from "@/components/shared/product-image";
import { ArrowRightIcon } from "@/components/ui/icons";
import { formatCop } from "@/lib/utils/currency";
import type { CatalogProduct } from "@/services/product-service";

type ProductCardProps = {
  product: CatalogProduct;
};

function availabilityLabel(product: CatalogProduct): string {
  if (product.quantity_available === null) {
    return "Sin stock informado";
  }

  return product.quantity_available > 0 ? "En stock" : "Agotado";
}

function availabilityClassName(product: CatalogProduct): string {
  if (product.quantity_available === null) {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  return product.quantity_available > 0
    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
    : "bg-red-50 text-red-700 ring-red-200";
}

export function ProductCard({ product }: ProductCardProps) {
  const productHref = `/products/${product.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative">
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className="aspect-[4/3] w-full"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${availabilityClassName(product)}`}
          >
            {availabilityLabel(product)}
          </span>
          {!product.is_active ? (
            <span className="inline-flex rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white">
              Inactivo
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 text-base font-semibold leading-6 text-slate-900">
          {product.is_active ? (
            <Link href={productHref} className="transition hover:text-brand-600">
              {product.name}
            </Link>
          ) : (
            product.name
          )}
        </h2>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
          {product.description ?? "Sin descripción disponible."}
        </p>

        <div className="mt-auto pt-4">
          <p className="text-xl font-bold tracking-tight text-slate-950">
            {formatCop(product.price)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Precio en COP</p>

          {product.is_active ? (
            <Link
              href={productHref}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Ver producto
              <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-400">
              No disponible
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
