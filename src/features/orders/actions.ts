"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { isValidUuid } from "@/lib/validations/uuid";
import { createOrderFromCart, OrderError } from "@/services/order-service";
import { initialOrderState, type OrderActionState } from "./types";

function getRawValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function createOrderAction(
  _prevState: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  await requireUser();

  const idempotencyKey = getRawValue(formData, "idempotencyKey").trim();

  if (!isValidUuid(idempotencyKey)) {
    return {
      status: "error",
      message: "La solicitud no es válida.",
    };
  }

  let orderId: string;

  try {
    orderId = await createOrderFromCart(idempotencyKey);
  } catch (error) {
    if (error instanceof OrderError) {
      return {
        status: "error",
        message: error.message,
      };
    }

    console.error("No se pudo crear el pedido", error);
    return {
      status: "error",
      message: "No se pudo crear el pedido. Intenta nuevamente.",
    };
  }

  revalidatePath("/cart");
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);

  redirect(`/orders/${orderId}`);

  return initialOrderState;
}
