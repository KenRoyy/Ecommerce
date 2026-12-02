"use client";

import { useActionState } from "react";
import { removeCartItemAction, updateCartItemAction } from "../actions";
import { initialCartState } from "../types";

type CartItemControlsProps = {
  itemId: string;
  quantity: number;
  maxQuantity: number | null;
  disabled: boolean;
};

export function CartItemControls({
  itemId,
  quantity,
  maxQuantity,
  disabled,
}: CartItemControlsProps) {
  const [updateState, updateAction, updatePending] = useActionState(
    updateCartItemAction,
    initialCartState,
  );
  const [removeState, removeAction, removePending] = useActionState(
    removeCartItemAction,
    initialCartState,
  );
  const updateDisabled =
    disabled || maxQuantity === null || maxQuantity <= 0 || updatePending;

  return (
    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <form action={updateAction} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="cartItemId" value={itemId} />
          <div>
            <label
              htmlFor={`cart-quantity-${itemId}`}
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Cantidad
            </label>
            <input
              id={`cart-quantity-${itemId}`}
              name="quantity"
              type="number"
              min={1}
              max={maxQuantity ?? undefined}
              defaultValue={quantity}
              required
              disabled={updateDisabled}
              className="mt-1 w-20 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={updateDisabled}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updatePending ? "Actualizando..." : "Actualizar"}
          </button>
        </form>

        <form action={removeAction}>
          <input type="hidden" name="cartItemId" value={itemId} />
          <button
            type="submit"
            disabled={removePending}
            className="text-sm font-semibold text-red-600 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {removePending ? "Eliminando..." : "Eliminar"}
          </button>
        </form>
      </div>

      {updateState.status === "error" && updateState.message ? (
        <p className="text-sm text-red-600" role="alert">
          {updateState.message}
        </p>
      ) : null}

      {updateState.status === "success" && updateState.message ? (
        <p className="text-sm text-emerald-700">{updateState.message}</p>
      ) : null}

      {removeState.status === "error" && removeState.message ? (
        <p className="text-sm text-red-600" role="alert">
          {removeState.message}
        </p>
      ) : null}
    </div>
  );
}
