import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRightIcon, PackageIcon } from "@/components/ui/icons";
import {
  listCategories,
  type CatalogCategory,
} from "@/services/product-service";

export const metadata: Metadata = {
  title: "Categorías",
};

export const instant = false;

export default async function CategoriesPage() {
  await connection();

  let categories: CatalogCategory[] = [];
  let loadError = false;

  try {
    categories = await listCategories(false);
  } catch (error) {
    console.error("No se pudieron cargar las categorías", error);
    loadError = true;
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">
          Inicio
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">Categorías</span>
      </nav>

      <div className="mt-4 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Categorías
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Explora el catálogo por categoría y encuentra más rápido lo que
          necesitas.
        </p>
      </div>

      {loadError ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          <p className="font-medium">No se pudieron cargar las categorías.</p>
          <p className="mt-1 text-sm">Intenta nuevamente en unos segundos.</p>
        </div>
      ) : categories.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-xl font-bold text-brand-600 transition group-hover:bg-brand-100">
                {category.name.slice(0, 1).toUpperCase()}
              </span>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-slate-950">
                {category.name}
              </h2>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
                {category.description ??
                  "Explora los productos disponibles en esta categoría."}
              </p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                Ver productos
                <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <PackageIcon className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-4 font-medium text-slate-700">
            Todavía no hay categorías publicadas.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Las categorías aparecerán aquí cuando estén disponibles.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Ir al catálogo
          </Link>
        </div>
      )}
    </main>
  );
}
