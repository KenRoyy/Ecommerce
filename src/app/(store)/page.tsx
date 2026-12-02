import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ProductCard } from "@/features/products/components/product-card";
import {
  ArrowRightIcon,
  CartIcon,
  CheckIcon,
  PackageIcon,
  ShieldCheckIcon,
} from "@/components/ui/icons";
import {
  listCategories,
  listProducts,
  type CatalogCategory,
  type CatalogProduct,
} from "@/services/product-service";

export const metadata: Metadata = {
  title: "Inicio",
};

export const instant = false;

export default async function HomePage() {
  await connection();

  let products: CatalogProduct[] = [];
  let categories: CatalogCategory[] = [];
  let loadError = false;

  try {
    [products, categories] = await Promise.all([
      listProducts(),
      listCategories(false),
    ]);
  } catch (error) {
    console.error("No se pudo cargar la página de inicio", error);
    loadError = true;
  }

  const featuredProducts = products.slice(0, 8);
  const visibleCategories = categories.slice(0, 6);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-6 py-10 text-white shadow-xl shadow-slate-900/20 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute bottom-0 right-1/3 h-48 w-48 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-brand-200">
            <PackageIcon className="h-4 w-4" />
            Catálogo online
          </span>
          <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Todo lo que buscas, en un solo lugar.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
            Encuentra productos, revisa su disponibilidad y gestiona tu compra
            con una experiencia simple y segura.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600"
            >
              Explorar catálogo
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Ver categorías
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
            <span className="inline-flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-emerald-400" />
              {products.length > 0
                ? `${products.length} productos disponibles`
                : "Catálogo en preparación"}
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheckIcon className="h-4 w-4 text-brand-300" />
              Compra protegida
            </span>
          </div>
        </div>

        <div className="pointer-events-none absolute -right-8 top-1/2 hidden h-80 w-80 -translate-y-1/2 lg:block">
          <div className="absolute inset-0 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute left-6 top-4 w-40 rotate-[-8deg] rounded-2xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur">
            <div className="h-24 rounded-xl bg-gradient-to-br from-brand-200 to-brand-500/70" />
            <div className="mt-4 h-2.5 w-20 rounded-full bg-white/40" />
            <div className="mt-2 h-2 w-12 rounded-full bg-white/20" />
          </div>
          <div className="absolute right-0 top-24 w-44 rotate-[7deg] rounded-2xl border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur">
            <div className="flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-slate-200 to-slate-400/60 text-slate-600">
              <PackageIcon className="h-10 w-10" />
            </div>
            <div className="mt-4 h-2.5 w-24 rounded-full bg-white/40" />
            <div className="mt-2 h-2 w-16 rounded-full bg-white/20" />
          </div>
        </div>
      </section>

      {loadError ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          No se pudo cargar el catálogo en este momento. Intenta nuevamente en
          unos segundos.
        </p>
      ) : null}

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              Compra por categoría
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Encuentra más rápido lo que necesitas.
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            Ver todas
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {visibleCategories.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCategories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-lg font-bold text-brand-600 transition group-hover:bg-brand-100">
                    {category.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      {category.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">
                      {category.description ??
                        "Explora los productos disponibles en esta categoría."}
                    </p>
                  </div>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                  Ver productos
                  <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm text-slate-500">
              Todavía no hay categorías publicadas.
            </p>
            <Link
              href="/products"
              className="mt-3 inline-flex text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Ir al catálogo
            </Link>
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              Productos destacados
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Una selección de lo que está disponible ahora.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            Ver catálogo completo
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <PackageIcon className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              Aún no hay productos publicados.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Cuando se agreguen productos, aparecerán aquí.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              Compra en tres pasos
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Un flujo directo, con validaciones en el servidor.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            Empezar ahora
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
              <PackageIcon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">Explora</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Revisa el catálogo y consulta la disponibilidad de cada producto.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
              <CartIcon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">Agrega</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Guarda tus productos en el carrito y ajusta las cantidades.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
              <CheckIcon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">Confirma</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              El pedido se crea con precios y existencias verificados en el
              servidor.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
