import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRightIcon, PackageIcon } from "@/components/ui/icons";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-950 text-white shadow-lg shadow-slate-950/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
              <PackageIcon className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-xs text-slate-400">Panel</span>
              <span className="block font-bold tracking-tight">
                Administración
              </span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-300 transition hover:text-brand-200"
          >
            Volver a la tienda
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <div>{children}</div>
    </div>
  );
}
