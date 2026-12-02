"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CartIcon, CheckIcon } from "@/components/ui/icons";
import { addToCartAction } from "../actions";
import { initialCartState } from "../types";

type AddToCartFormProps = {
  productId: string;
  maxQuantity: number | null;
};

export function AddToCartForm({ productId, maxQuantity }: AddToCartFormProps) {
  const [state, formAction, pending] = useActionState(
    addToCartAction,
    initialCartState,
  );
  const outOfStock = maxQuantity === null || maxQuantity <= 0;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />

      <div>
        <label
          htmlFor={`quantity-${productId}`}
          className="block text-sm font-semibold text-slate-700"
        >
          Cantidad
        </label>
        <div className="mt-2 flex items-center gap-3">
          <input
            id={`quantity-${productId}`}
            name="quantity"
            type="number"
            min={1}
            max={maxQuantity ?? undefined}
            defaultValue={1}
            required
            disabled={outOfStock || pending}
            className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-slate-100"
          />
          {maxQuantity !== null && maxQuantity > 0 ? (
            <p className="text-sm text-slate-500">
              {maxQuantity} {maxQuantity === 1 ? "unidad" : "unidades"}{" "}
              disponibles
            </p>
          ) : null}
        </div>
        {state.fieldErrors?.quantity ? (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {state.fieldErrors.quantity}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={outOfStock || pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        <CartIcon className="h-5 w-5" />
        {pending
          ? "Agregando..."
          : outOfStock
            ? "Sin existencias"
            : "Agregar al carrito"}
      </button>

      {state.status === "error" && state.message ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.message}
        </p>
      ) : null}

      {state.status === "success" && state.message ? (
        <p className="flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          <CheckIcon className="h-4 w-4" />
          {state.message}
          <Link href="/cart" className="font-semibold underline">
            Ver carrito
          </Link>
        </p>
      ) : null}
    </form>
  );
}
