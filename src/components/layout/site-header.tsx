import Link from "next/link";
import {
  CartIcon,
  MenuIcon,
  PackageIcon,
  SearchIcon,
  UserIcon,
} from "@/components/ui/icons";
import { getCurrentUser } from "@/lib/auth/session";
import { getCart, type CartSummary } from "@/services/cart-service";
import { listCategories, type CatalogCategory } from "@/services/product-service";

export async function SiteHeader() {
  const user = await getCurrentUser();

  const categoriesPromise: Promise<CatalogCategory[]> = listCategories(false).catch(
    (error: unknown) => {
      console.error("No se pudieron cargar las categorías del encabezado", error);
      return [];
    },
  );

  const cartPromise: Promise<CartSummary | null> = user
    ? getCart(user.id).catch((error: unknown) => {
        console.error("No se pudo cargar el carrito del encabezado", error);
        return null;
      })
    : Promise.resolve(null);

  const [categories, cart] = await Promise.all([categoriesPromise, cartPromise]);

  const displayName = user?.email?.split("@")[0] ?? "Cliente";
  const cartCount = cart?.itemCount ?? 0;
  const accountHref = user ? "/account" : "/login";
  const ordersHref = user ? "/orders" : "/login?next=/orders";
  const cartHref = user ? "/cart" : "/login?next=/cart";

  return (
    <header className="sticky top-0 z-50 shadow-lg shadow-slate-950/10">
      <div className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-sm">
              <PackageIcon className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight sm:text-xl">
              Tienda<span className="text-brand-400">Online</span>
            </span>
          </Link>

          <form action="/products" role="search" className="hidden min-w-0 flex-1 md:block">
            <div className="flex overflow-hidden rounded-lg bg-white ring-2 ring-transparent transition focus-within:ring-brand-400">
              <input
                type="search"
                name="q"
                aria-label="Buscar productos"
                placeholder="Buscar productos, marcas y más..."
                className="min-w-0 flex-1 px-4 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                aria-label="Buscar"
                className="flex items-center justify-center bg-brand-500 px-4 text-white transition hover:bg-brand-600"
              >
                <SearchIcon className="h-5 w-5" />
              </button>
            </div>
          </form>

          <nav className="ml-auto flex items-center gap-2 sm:gap-4">
            <Link
              href={accountHref}
              aria-label="Mi cuenta"
              className="flex items-center rounded-lg p-2 text-slate-200 transition hover:bg-white/10 hover:text-white sm:hidden"
            >
              <UserIcon className="h-6 w-6" />
            </Link>

            <Link
              href={accountHref}
              className="hidden items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-white/10 sm:flex"
            >
              <UserIcon className="h-5 w-5 text-slate-300" />
              <span className="leading-tight">
                <span className="block text-[11px] text-slate-400">
                  Hola, {displayName}
                </span>
                <span className="block text-sm font-semibold text-white">
                  Mi cuenta
                </span>
              </span>
            </Link>

            <Link
              href={ordersHref}
              className="hidden leading-tight transition hover:text-brand-300 sm:block"
            >
              <span className="block text-[11px] text-slate-400">Compras</span>
              <span className="block text-sm font-semibold text-white">
                Mis pedidos
              </span>
            </Link>

            <Link
              href={cartHref}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-white/10"
            >
              <span className="relative">
                <CartIcon className="h-7 w-7" />
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              </span>
              <span className="hidden leading-tight sm:block">
                <span className="block text-[11px] text-slate-400">Tu</span>
                <span className="block text-sm font-semibold text-white">
                  Carrito
                </span>
              </span>
            </Link>
          </nav>
        </div>

        <div className="border-t border-white/10 bg-slate-900">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 text-sm">
            <Link
              href="/products"
              className="flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 font-semibold text-white transition hover:bg-white/10"
            >
              <MenuIcon className="h-4 w-4" />
              Todas
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="shrink-0 rounded-md px-3 py-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                {category.name}
              </Link>
            ))}
            <Link
              href="/categories"
              className="ml-auto hidden shrink-0 rounded-md px-3 py-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white sm:block"
            >
              Ver todas
            </Link>
          </div>
        </div>

        <form action="/products" role="search" className="bg-slate-900 px-4 pb-3 md:hidden">
          <div className="flex overflow-hidden rounded-lg bg-white ring-2 ring-transparent focus-within:ring-brand-400">
            <input
              type="search"
              name="q"
              aria-label="Buscar productos"
              placeholder="Buscar productos..."
              className="min-w-0 flex-1 px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="flex items-center justify-center bg-brand-500 px-4 text-white"
            >
              <SearchIcon className="h-5 w-5" />
            </button>
          </div>
        </form>
      </div>
    </header>
  );
}
