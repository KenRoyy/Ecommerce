"use client";

import { logoutAction } from "../actions";

export function LogoutButton() {
  return (
    <form action={logoutAction} className="mt-6">
      <button
        type="submit"
        className="w-full rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
      >
        Cerrar sesión
      </button>
    </form>
  );
}
