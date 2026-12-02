import type { Metadata } from "next";
import Link from "next/link";
import { PackageIcon } from "@/components/ui/icons";
import { ProductCard } from "@/features/products/components/product-card";
import { requireAdmin } from "@/lib/auth/session";
import { listAdminProducts } from "@/services/product-service";

export const metadata: Metadata = {
  title: "Catálogo administrativo",
};

export const instant = false;

export default async function AdminProductsPage() {
  const user = await requireAdmin();
  const products = await listAdminProducts();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/admin" className="transition hover:text-brand-600">
          Administración
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">Catálogo</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Catálogo administrativo
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sesión verificada. Usuario: {user.email ?? "—"}
          </p>
        </div>
        <Link
          href="/admin"
          className="text-sm font-semibold text-brand-600 transition hover:text-brand-700"
        >
          Volver al panel
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <PackageIcon className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-4 font-medium text-slate-700">
            No hay productos registrados.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Los productos aparecerán aquí cuando se agreguen al catálogo.
          </p>
        </div>
      )}
    </main>
  );
}
