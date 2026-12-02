import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, PackageIcon } from "@/components/ui/icons";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Administración",
};

export const instant = false;

export default async function AdminPage() {
  const user = await requireAdmin();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <PackageIcon className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950">
          Panel administrativo
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sesión verificada. Usuario: {user.email ?? "—"}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Ver catálogo administrativo
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Ir a la tienda
          </Link>
        </div>
      </div>
    </main>
  );
}
