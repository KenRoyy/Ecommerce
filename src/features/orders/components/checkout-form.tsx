"use client";

import { useActionState } from "react";
import { ArrowRightIcon, ShieldCheckIcon } from "@/components/ui/icons";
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
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {pending ? "Creando pedido..." : "Confirmar pedido"}
        <ArrowRightIcon className="h-4 w-4" />
      </button>

      {disabled ? (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Revisa las disponibilidades antes de confirmar el pedido.
        </p>
      ) : (
        <p className="flex items-start gap-2 text-xs leading-5 text-slate-500">
          <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          El pedido se crea con los precios y existencias verificados en el
          servidor.
        </p>
      )}

      {state.status === "error" && state.message ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
