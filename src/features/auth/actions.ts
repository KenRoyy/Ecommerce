"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils/redirect";
import { validateAuthForm } from "./validation";
import type { AuthActionState } from "./types";

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "") ?? "http://localhost:3000";

function getRawValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getEmail(formData: FormData): string {
  return getRawValue(formData, "email").trim().toLowerCase();
}

function getPassword(formData: FormData): string {
  return getRawValue(formData, "password");
}

function getNext(formData: FormData): string {
  return getRawValue(formData, "next");
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = getEmail(formData);
  const password = getPassword(formData);
  const next = getNext(formData);
  const { fieldErrors, message } = validateAuthForm({
    mode: "login",
    email,
    password,
  });

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", fieldErrors, message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error("No se pudo iniciar sesión", error.message);
    return {
      status: "error",
      message: "No se pudo iniciar sesión. Verifica tu correo y contraseña.",
    };
  }

  redirect(safeRedirectPath(next, "/account"));
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = getEmail(formData);
  const password = getPassword(formData);
  const fullName = getRawValue(formData, "fullName").trim().replace(/\s+/g, " ");
  const phone = getRawValue(formData, "phone").trim();
  const { fieldErrors, message } = validateAuthForm({
    mode: "register",
    email,
    password,
    fullName,
    phone,
  });

  if (Object.keys(fieldErrors).length > 0) {
    return { status: "error", fieldErrors, message };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
      },
      emailRedirectTo: `${appUrl}/auth/callback`,
    },
  });

  if (error) {
    console.error("No se pudo crear la cuenta", error.message);
    return {
      status: "error",
      message: "No se pudo crear la cuenta. Intenta nuevamente.",
    };
  }

  if (data.session) {
    redirect("/account");
  }

  return {
    status: "success",
    message: "Cuenta creada. Revisa tu correo para confirmar tu correo.",
  };
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("No se pudo cerrar la sesión", error.message);
  }

  redirect("/login");
}
