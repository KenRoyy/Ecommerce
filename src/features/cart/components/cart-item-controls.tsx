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
    <div className="mt-4 space-y-3">
      <form action={updateAction} className="flex flex-wrap items-end gap-2">
        <input type="hidden" name="cartItemId" value={itemId} />
        <div>
          <label
            htmlFor={`cart-quantity-${itemId}`}
            className="block text-sm font-medium text-zinc-700"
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
            className="mt-1 w-24 rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-100"
          />
        </div>
        <button
          type="submit"
          disabled={updateDisabled}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {updatePending ? "Actualizando..." : "Actualizar"}
        </button>
      </form>

      {updateState.status === "error" && updateState.message ? (
        <p className="text-sm text-red-600" role="alert">
          {updateState.message}
        </p>
      ) : null}

      {updateState.status === "success" && updateState.message ? (
        <p className="text-sm text-emerald-700">{updateState.message}</p>
      ) : null}

      <form action={removeAction}>
        <input type="hidden" name="cartItemId" value={itemId} />
        <button
          type="submit"
          disabled={removePending}
          className="text-sm font-medium text-red-600 underline disabled:cursor-not-allowed disabled:opacity-60"
        >
          {removePending ? "Eliminando..." : "Eliminar"}
        </button>
      </form>

      {removeState.status === "error" && removeState.message ? (
        <p className="text-sm text-red-600" role="alert">
          {removeState.message}
        </p>
      ) : null}
    </div>
  );
}
