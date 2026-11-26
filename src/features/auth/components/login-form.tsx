"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "../actions";
import { initialAuthState } from "../types";
import { AuthInput } from "./auth-input";

type LoginFormProps = {
  next: string;
};

export function LoginForm({ next }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginAction, initialAuthState);
  const fieldErrors = state.fieldErrors;
  const errorMessage = state.status === "error" ? state.message : undefined;

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && errorMessage ? (
        <p className="text-sm text-red-600" role="alert">
          {errorMessage}
        </p>
      ) : null}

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
        id="password"
        name="password"
        type="password"
        label="Contraseña"
        autoComplete="current-password"
        placeholder="••••••••"
        required
        maxLength={72}
        error={fieldErrors?.password}
      />

      <input type="hidden" name="next" value={next} />

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Ingresando..." : "Iniciar sesión"}
      </button>

      <p className="text-center text-sm text-zinc-600">
        ¿No tienes una cuenta?{" "}
        <Link href="/register" className="font-medium text-zinc-900 underline">
          Regístrate
        </Link>
      </p>
    </form>
  );
}
