import Link from "next/link";
import { PackageIcon, ShieldCheckIcon } from "@/components/ui/icons";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link href="/" className="inline-flex items-center gap-2 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
              <PackageIcon className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Tienda<span className="text-brand-400">Online</span>
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-6 text-slate-400">
            Un catálogo sencillo para encontrar productos, revisar disponibilidad
            y gestionar tus compras.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
            Tienda
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link href="/products" className="transition hover:text-brand-300">
                Catálogo
              </Link>
            </li>
            <li>
              <Link href="/categories" className="transition hover:text-brand-300">
                Categorías
              </Link>
            </li>
            <li>
              <Link href="/cart" className="transition hover:text-brand-300">
                Carrito
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
            Tu cuenta
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link href="/account" className="transition hover:text-brand-300">
                Mi cuenta
              </Link>
            </li>
            <li>
              <Link href="/orders" className="transition hover:text-brand-300">
                Mis pedidos
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition hover:text-brand-300">
                Iniciar sesión
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
            Compra informada
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li>Precios en pesos colombianos (COP).</li>
            <li className="flex items-start gap-2">
              <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>Acceso protegido y validación en el servidor.</span>
            </li>
            <li>Disponibilidad sujeta al inventario actual.</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Tienda Online. Todos los derechos reservados.</p>
          <p>Compra online de productos físicos.</p>
        </div>
      </div>
    </footer>
  );
}
