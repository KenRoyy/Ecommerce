import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthUser = {
  id: string;
  email: string | null;
};

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    const isMissingSession =
      error.name === "AuthSessionMissingError" ||
      error.message === "Auth session missing!";

    if (!isMissingSession) {
      console.error("No se pudo obtener la sesión", error.message);
    }

    return null;
  }

  const user = data.user;

  if (!user) {
    return null;
  }

  return { id: user.id, email: user.email ?? null };
});

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_admin");

  if (error) {
    console.error("No se pudo verificar el rol de administrador", error.message);
    redirect("/account");
  }

  if (!data) {
    redirect("/account");
  }

  return user;
}
