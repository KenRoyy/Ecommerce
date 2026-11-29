"use client";

import { useActionState } from "react";
import { createOrderAction } from "../actions";
import { initialOrderState } from "../types";

type CheckoutFormProps = {
  idempotencyKey: string;
  disabled?: boolean;
};

export function CheckoutForm({
  idempotencyKey,
  disabled = false,
}: CheckoutFormProps) {
  const [state, formAction, pending] = useActionState(
    createOrderAction,
    initialOrderState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />

      <button
        type="submit"
        disabled={disabled || pending}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creando pedido..." : "Confirmar pedido"}
      </button>

      {disabled ? (
        <p className="text-sm text-zinc-600">
          Revisa las disponibilidades antes de confirmar el pedido.
        </p>
      ) : null}

      {state.status === "error" && state.message ? (
        <p className="text-sm text-red-600" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
