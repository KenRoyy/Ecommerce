"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "../actions";
import { initialAuthState } from "../types";
import { AuthInput } from "./auth-input";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialAuthState);
  const fieldErrors = state.fieldErrors;
  const errorMessage = state.status === "error" ? state.message : undefined;
  const successMessage = state.status === "success" ? state.message : undefined;

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && errorMessage ? (
        <p className="text-sm text-red-600" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {state.status === "success" && successMessage ? (
        <p className="text-sm text-emerald-700" role="status">
          {successMessage}
        </p>
      ) : null}

      <AuthInput
        id="fullName"
        name="fullName"
        type="text"
        label="Nombre completo"
        autoComplete="name"
        placeholder="Nombre Apellido"
        required
        minLength={2}
        maxLength={120}
        error={fieldErrors?.fullName}
      />

      <AuthInput
        id="email"
        name="email"
        type="email"
        label="Correo"
        autoComplete="email"
        placeholder="tu@correo.com"
        required
        error={fieldErrors?.email}
      />

      <AuthInput
        id="phone"
        name="phone"
        type="tel"
        label="Teléfono"
        autoComplete="tel"
        placeholder="+57 300 123 4567"
        required
        inputMode="tel"
        error={fieldErrors?.phone}
      />

      <AuthInput
        id="password"
        name="password"
        type="password"
        label="Contraseña"
        autoComplete="new-password"
        placeholder="Mínimo 8 caracteres"
        required
        minLength={8}
        maxLength={72}
        error={fieldErrors?.password}
      />

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creando cuenta..." : "Crear cuenta"}
      </button>

      <p className="text-center text-sm text-zinc-600">
        ¿Ya tienes una cuenta?{" "}
        <Link href="/login" className="font-medium text-zinc-900 underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
