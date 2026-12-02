import type { ReactNode } from "react";
import Link from "next/link";
import { PackageIcon, ShieldCheckIcon } from "@/components/ui/icons";

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <header className="bg-slate-950 py-5">
        <div className="mx-auto flex max-w-7xl justify-center px-4">
          <Link href="/" className="inline-flex items-center gap-2 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm">
              <PackageIcon className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight">
              Tienda<span className="text-brand-400">Online</span>
            </span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            {children}
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheckIcon className="h-4 w-4 text-brand-600" />
            Acceso protegido y validado en el servidor.
          </p>
          <p className="mt-2 text-center text-xs text-slate-500">
            <Link href="/" className="font-semibold text-slate-700 underline">
              Volver a la tienda
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
