import type { Metadata } from "next";
import Link from "next/link";
import { listCategories } from "@/services/product-service";

export const metadata: Metadata = {
  title: "Categorías",
};

export const instant = false;

export default async function CategoriesPage() {
  const categories = await listCategories(false);

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-4xl space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Categorías</h1>
        <p className="text-zinc-600">Explora las categorías disponibles en la tienda.</p>

        <ul className="space-y-3">
          {categories.map((category) => (
            <li key={category.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
              <Link href={`/products?category=${category.slug}`} className="text-lg font-medium text-zinc-900 underline">
                {category.name}
              </Link>
              {category.description ? (
                <p className="mt-1 text-sm text-zinc-600">{category.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
