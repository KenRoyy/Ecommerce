import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ProductCard } from "@/features/products/components/product-card";
import { PackageIcon, SearchIcon } from "@/components/ui/icons";
import {
  listCategories,
  listProducts,
  type CatalogCategory,
  type CatalogProduct,
  type CatalogSort,
} from "@/services/product-service";

export const metadata: Metadata = {
  title: "Catálogo",
};

export const instant = false;

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string;
    q?: string;
    sort?: string;
  }>;
};

type ProductsHrefOptions = {
  category?: string;
  q?: string;
  sort?: CatalogSort;
};

const sortOptions: Array<{ value: CatalogSort; label: string }> = [
  { value: "name", label: "Nombre" },
  { value: "price_asc", label: "Menor precio" },
  { value: "price_desc", label: "Mayor precio" },
];

function buildProductsHref({ category, q, sort }: ProductsHrefOptions): string {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
  }

  if (q) {
    params.set("q", q);
  }

  if (sort && sort !== "name") {
    params.set("sort", sort);
  }

  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await connection();

  const { category, q, sort } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const sortValue: CatalogSort =
    sort === "price_asc" || sort === "price_desc" ? sort : "name";

  let products: CatalogProduct[] = [];
  let categories: CatalogCategory[] = [];
  let loadError = false;

  try {
    [products, categories] = await Promise.all([
      listProducts({
        categorySlug: category,
        search,
        sort: sortValue,
      }),
      listCategories(false),
    ]);
  } catch (error) {
    console.error("No se pudo cargar el catálogo", error);
    loadError = true;
  }

  const activeCategory = categories.find((item) => item.slug === category);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">
          Inicio
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">Catálogo</span>
      </nav>

      <div className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          {activeCategory ? activeCategory.name : "Catálogo"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          {search
            ? `Resultados para “${search}”.`
            : activeCategory?.description ??
              "Explora los productos activos y revisa su disponibilidad."}
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-36 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Filtros
            </h2>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Categorías
              </h3>
              <ul className="mt-3 space-y-1 text-sm">
                <li>
                  <Link
                    href={buildProductsHref({
                      q: search || undefined,
                      sort: sortValue,
                    })}
                    aria-current={!activeCategory ? "page" : undefined}
                    className={`block rounded-lg px-3 py-2 transition ${
                      !activeCategory
                        ? "bg-brand-50 font-semibold text-brand-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    Todas
                  </Link>
                </li>
                {categories.map((item) => {
                  const isActive = item.slug === category;

                  return (
                    <li key={item.id}>
                      <Link
                        href={buildProductsHref({
                          category: item.slug,
                          q: search || undefined,
                          sort: sortValue,
                        })}
                        aria-current={isActive ? "page" : undefined}
                        className={`block rounded-lg px-3 py-2 transition ${
                          isActive
                            ? "bg-brand-50 font-semibold text-brand-700"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {search || activeCategory ? (
              <Link
                href="/products"
                className="mt-5 inline-flex text-sm font-semibold text-brand-600 transition hover:text-brand-700"
              >
                Limpiar filtros
              </Link>
            ) : null}
          </div>
        </aside>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              {products.length}{" "}
              {products.length === 1 ? "producto" : "productos"}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Ordenar
              </span>
              {sortOptions.map((option) => {
                const isActive = sortValue === option.value;

                return (
                  <Link
                    key={option.value}
                    href={buildProductsHref({
                      category,
                      q: search || undefined,
                      sort: option.value,
                    })}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-slate-950 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    {option.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            <Link
              href={buildProductsHref({
                q: search || undefined,
                sort: sortValue,
              })}
              aria-current={!activeCategory ? "page" : undefined}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${
                !activeCategory
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-600"
              }`}
            >
              Todas
            </Link>
            {categories.map((item) => (
              <Link
                key={item.id}
                href={buildProductsHref({
                  category: item.slug,
                  q: search || undefined,
                  sort: sortValue,
                })}
                aria-current={item.slug === category ? "page" : undefined}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${
                  item.slug === category
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-600"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {search ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
              <span className="inline-flex items-center gap-2">
                <SearchIcon className="h-4 w-4" />
                Mostrando resultados para “{search}”
              </span>
              <Link
                href={buildProductsHref({
                  category,
                  sort: sortValue,
                })}
                className="font-semibold underline"
              >
                Limpiar búsqueda
              </Link>
            </div>
          ) : null}

          {loadError ? (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
              <p className="font-medium">No se pudo cargar el catálogo.</p>
              <p className="mt-1 text-sm">Intenta nuevamente en unos segundos.</p>
            </div>
          ) : products.length > 0 ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <PackageIcon className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">
                No encontramos productos.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Prueba con otra categoría o limpia los filtros.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-flex rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Ver todo el catálogo
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
