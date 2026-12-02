import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ProductImage } from "@/components/shared/product-image";
import {
  CheckIcon,
  PackageIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";
import { AddToCartForm } from "@/features/cart/components/add-to-cart-form";
import { ProductCard } from "@/features/products/components/product-card";
import { getCurrentUser } from "@/lib/auth/session";
import { formatCop } from "@/lib/utils/currency";
import {
  getPublicProductBySlug,
  listProducts,
  type CatalogProduct,
} from "@/services/product-service";

export const metadata: Metadata = {
  title: "Producto",
};

export const instant = false;

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function availabilityLabel(product: CatalogProduct): string {
  if (product.quantity_available === null) {
    return "Disponibilidad no informada";
  }

  return product.quantity_available > 0
    ? `${product.quantity_available} unidades disponibles`
    : "Agotado";
}

function availabilityClassName(product: CatalogProduct): string {
  if (product.quantity_available === null) {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  return product.quantity_available > 0
    ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
    : "bg-red-50 text-red-700 ring-red-200";
}

export default async function ProductPage({ params }: ProductPageProps) {
  await connection();
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [user, allProducts] = await Promise.all([
    getCurrentUser(),
    listProducts().catch((error: unknown) => {
      console.error("No se pudieron cargar los productos relacionados", error);
      return [] as CatalogProduct[];
    }),
  ]);

  const sameCategory = allProducts.filter(
    (item) => item.id !== product.id && item.category_id === product.category_id,
  );
  const relatedProducts = (
    sameCategory.length > 0
      ? sameCategory
      : allProducts.filter((item) => item.id !== product.id)
  ).slice(0, 4);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">
          Inicio
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <Link href="/products" className="transition hover:text-brand-600">
          Catálogo
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <ProductImage
              src={product.image_url}
              alt={product.name}
              className="aspect-square w-full rounded-2xl"
            />
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold tracking-tight text-slate-950">
              Acerca de este producto
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
              {product.description ?? "Sin descripción disponible."}
            </p>
          </div>
        </div>

        <div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-36">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              Producto
            </p>
            <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight text-slate-950">
                {formatCop(product.price)}
              </span>
              <span className="text-xs font-medium text-slate-500">COP</span>
            </div>

            <span
              className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${availabilityClassName(product)}`}
            >
              {availabilityLabel(product)}
            </span>

            <p className="mt-4 text-sm leading-6 text-slate-500">
              El precio y la disponibilidad se verifican nuevamente en el
              servidor al confirmar el pedido.
            </p>

            <div className="mt-6 border-t border-slate-200 pt-6">
              {user ? (
                <AddToCartForm
                  productId={product.id}
                  maxQuantity={product.quantity_available}
                />
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(`/products/${product.slug}`)}`}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  Inicia sesión para comprar
                </Link>
              )}
            </div>

            <ul className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-600">
              <li className="flex gap-3">
                <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                Compra protegida con autenticación.
              </li>
              <li className="flex gap-3">
                <PackageIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                Inventario validado en el servidor.
              </li>
              <li className="flex gap-3">
                <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                Datos históricos conservados en el pedido.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 ? (
        <section className="mt-12 space-y-5">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              También te puede interesar
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Más productos disponibles en el catálogo.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
