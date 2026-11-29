import type { Metadata } from "next";
import Link from "next/link";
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

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Mi cuenta</h1>
        <p className="mt-4 text-sm text-zinc-600">Correo: {user.email ?? "—"}</p>
        <p className="mt-1 text-sm text-zinc-600">Nombre: {profile?.full_name ?? "—"}</p>
        <p className="mt-1 text-sm text-zinc-600">Teléfono: {profile?.phone ?? "—"}</p>
        <p className="mt-1 text-sm text-zinc-600">
          Rol:{" "}
          {roleNames.length > 0
            ? roleNames.join(", ")
            : "customer"}
        </p>
        <Link href="/cart" className="mt-4 inline-block text-sm font-medium text-zinc-900 underline">
          Mi carrito
        </Link>
        <Link
          href="/orders"
          className="mt-4 inline-block text-sm font-medium text-zinc-900 underline"
        >
          Mis pedidos
        </Link>
        <LogoutButton />
      </div>
    </main>
  );
}
