import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { listAdminProducts } from "@/services/product-service";
import { ProductCard } from "@/features/products/components/product-card";

export const metadata: Metadata = {
  title: "Catálogo administrativo",
};

export const instant = false;

export default async function AdminProductsPage() {
  const user = await requireAdmin();
  const products = await listAdminProducts();

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <div className="w-full max-w-6xl space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Catálogo administrativo</h1>
          <p className="text-zinc-600">
            Sesión verificada. Usuario: {user.email ?? "—"}
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-zinc-600">
            No hay productos registrados.
          </p>
        )}
      </div>
    </main>
  );
}
