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
    <form action={formAction} className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          Iniciar sesión
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Ingresa con tu correo y contraseña para continuar.
        </p>
      </div>

      {state.status === "error" && errorMessage ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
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
        className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {pending ? "Ingresando..." : "Iniciar sesión"}
      </button>

      <p className="border-t border-slate-200 pt-4 text-center text-sm text-slate-600">
        ¿No tienes una cuenta?{" "}
        <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
          Regístrate
        </Link>
      </p>
    </form>
  );
}
