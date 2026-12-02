import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon, PackageIcon, CartIcon, UserIcon } from "@/components/ui/icons";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/features/auth/components/logout-button";

export const metadata: Metadata = {
  title: "Mi cuenta",
};

export const instant = false;

export default async function AccountPage() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("No se pudo cargar el perfil", error.message);
  }

  const { data: userRoles, error: userRolesError } = await supabase
    .from("user_roles")
    .select("role_id")
    .eq("user_id", user.id);

  if (userRolesError) {
    console.error("No se pudo cargar los roles", userRolesError.message);
  }

  let roleNames: string[] = [];
  const roleIds = (userRoles ?? []).map((row) => row.role_id);

  if (roleIds.length > 0) {
    const { data: roles, error: rolesError } = await supabase
      .from("roles")
      .select("id, name")
      .in("id", roleIds);

    if (rolesError) {
      console.error("No se pudo cargar los nombres de rol", rolesError.message);
    }

    roleNames = (roles ?? []).map((row) => row.name);
  }

  const displayName = profile?.full_name ?? user.email ?? "Cliente";
  const initial = displayName.slice(0, 1).toUpperCase();
  const isAdmin = roleNames.includes("admin");

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-slate-500">
        <Link href="/" className="transition hover:text-brand-600">
          Inicio
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="font-medium text-slate-700">Mi cuenta</span>
      </nav>

      <div className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">
          Mi cuenta
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Revisa tus datos y accede rápidamente a tus compras.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-2xl font-bold text-brand-600">
            {initial}
          </div>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-950">
            {displayName}
          </h2>
          <p className="mt-1 break-all text-sm text-slate-500">
            {user.email ?? "—"}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {(roleNames.length > 0 ? roleNames : ["customer"]).map((role) => (
              <span
                key={role}
                className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600"
              >
                {role}
              </span>
            ))}
          </div>

          <LogoutButton />
        </aside>

        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight text-slate-950">
              Información personal
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Nombre
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {profile?.full_name ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Correo
                </dt>
                <dd className="mt-1 break-all text-sm font-medium text-slate-900">
                  {user.email ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Teléfono
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {profile?.phone ?? "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/orders"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <PackageIcon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">Mis pedidos</h3>
              <p className="mt-1 text-sm text-slate-500">
                Consulta el historial y el detalle de tus compras.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                Ver pedidos
                <ChevronRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>

            <Link
              href="/cart"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <CartIcon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">Mi carrito</h3>
              <p className="mt-1 text-sm text-slate-500">
                Revisa los productos que tienes listos para comprar.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                Ver carrito
                <ChevronRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>

          {isAdmin ? (
            <Link
              href="/admin"
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-900 bg-slate-950 p-5 text-white shadow-sm transition hover:bg-slate-900"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                  <UserIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold">Panel administrativo</h3>
                  <p className="text-sm text-slate-400">
                    Gestiona el catálogo y las operaciones de la tienda.
                  </p>
                </div>
              </div>
              <ChevronRightIcon className="h-5 w-5 text-slate-400" />
            </Link>
          ) : null}
        </section>
      </div>
    </main>
  );
}
