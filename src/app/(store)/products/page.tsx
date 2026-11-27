import type { Metadata } from "next";
import Link from "next/link";
import { listCategories, listProducts } from "@/services/product-service";
import { ProductCard } from "@/features/products/components/product-card";

export const metadata: Metadata = {
  title: "Catálogo",
};

export const instant = false;

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { category } = await searchParams;
  const products = await listProducts({ categorySlug: category, includeInactive: false });
  const categories = await listCategories(false);

  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-16">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">Catálogo</h1>
            <p className="text-zinc-600">Productos activos disponibles para compra.</p>
          </div>
          <Link href="/cart" className="text-sm font-medium text-zinc-900 underline">
            Ver carrito
          </Link>
        </div>

        <nav aria-label="Categorías" className="flex flex-wrap gap-2">
          <Link
            href="/products"
            className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700"
          >
            Todas
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="rounded-full border border-zinc-300 px-3 py-1 text-sm text-zinc-700"
            >
              {category.name}
            </Link>
          ))}
        </nav>

        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-zinc-600">
            No hay productos activos para la categoría seleccionada.
          </p>
        )}
      </div>
    </main>
  );
}
