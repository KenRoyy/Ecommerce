"use client";

import Link from "next/link";
import { useActionState } from "react";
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
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />

      <div>
        <label
          htmlFor={`quantity-${productId}`}
          className="block text-sm font-medium text-zinc-700"
        >
          Cantidad
        </label>
        <input
          id={`quantity-${productId}`}
          name="quantity"
          type="number"
          min={1}
          max={maxQuantity ?? undefined}
          defaultValue={1}
          required
          disabled={outOfStock || pending}
          className="mt-1 w-28 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-100"
        />
        {maxQuantity !== null && maxQuantity > 0 ? (
          <p className="mt-1 text-xs text-zinc-500">
            Disponibles: {maxQuantity}
          </p>
        ) : null}
        {state.fieldErrors?.quantity ? (
          <p className="mt-1 text-sm text-red-600" role="alert">
            {state.fieldErrors.quantity}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={outOfStock || pending}
        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Agregando..." : outOfStock ? "Sin existencias" : "Agregar al carrito"}
      </button>

      {state.status === "error" && state.message ? (
        <p className="text-sm text-red-600" role="alert">
          {state.message}
        </p>
      ) : null}

      {state.status === "success" && state.message ? (
        <p className="text-sm text-emerald-700">
          {state.message}{" "}
          <Link href="/cart" className="font-medium underline">
            Ver carrito
          </Link>
        </p>
      ) : null}
    </form>
  );
}
