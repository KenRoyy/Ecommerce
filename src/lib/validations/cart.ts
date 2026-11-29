export type QuantityValidationResult =
  | { ok: true; value: number }
  | { ok: false; message: string };

export function validateCartQuantity(value: string): QuantityValidationResult {
  const trimmed = value.trim();

  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      message: "La cantidad debe ser un número entero positivo.",
    };
  }

  const quantity = Number(trimmed);

  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    return {
      ok: false,
      message: "La cantidad debe ser un número entero positivo.",
    };
  }

  if (quantity > 2_147_483_647) {
    return {
      ok: false,
      message: "La cantidad indicada es demasiado grande.",
    };
  }

  return { ok: true, value: quantity };
}
