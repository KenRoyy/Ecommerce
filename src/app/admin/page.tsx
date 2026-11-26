import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Administración",
};

export const instant = false;

export default async function AdminPage() {
  const user = await requireAdmin();

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Panel administrativo</h1>
        <p className="mt-4 text-sm text-zinc-600">Sesión verificada.</p>
        <p className="mt-1 text-sm text-zinc-600">Usuario: {user.email ?? "—"}</p>
      </div>
    </main>
  );
}
