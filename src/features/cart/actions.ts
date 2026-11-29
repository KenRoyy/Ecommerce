"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { validateCartQuantity } from "@/lib/validations/cart";
import { isValidUuid } from "@/lib/validations/uuid";
import {
  addProductToCart,
  CartError,
  removeCartItem,
  updateCartItemQuantity,
} from "@/services/cart-service";
import type { CartActionState } from "./types";

function getRawValue(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getQuantity(formData: FormData): string {
  return getRawValue(formData, "quantity");
}

export async function addToCartAction(
  _prevState: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const user = await requireUser();
  const productId = getRawValue(formData, "productId");
  const quantityResult = validateCartQuantity(getQuantity(formData));

  if (!isValidUuid(productId)) {
    return {
      status: "error",
      message: "El producto indicado no es válido.",
    };
  }

  if (!quantityResult.ok) {
    return {
      status: "error",
      fieldErrors: { quantity: quantityResult.message },
      message: "Revisa la cantidad indicada.",
    };
  }

  try {
    await addProductToCart(user.id, productId, quantityResult.value);
    revalidatePath("/cart");
    return {
      status: "success",
      message: "Producto agregado al carrito.",
    };
  } catch (error) {
    if (error instanceof CartError) {
      return { status: "error", message: error.message };
    }

    console.error("No se pudo agregar el producto al carrito", error);
    return {
      status: "error",
      message: "No se pudo agregar el producto. Intenta nuevamente.",
    };
  }
}

export async function updateCartItemAction(
  _prevState: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const user = await requireUser();
  const cartItemId = getRawValue(formData, "cartItemId");
  const quantityResult = validateCartQuantity(getQuantity(formData));

  if (!isValidUuid(cartItemId)) {
    return {
      status: "error",
      message: "El artículo del carrito no es válido.",
    };
  }

  if (!quantityResult.ok) {
    return {
      status: "error",
      fieldErrors: { quantity: quantityResult.message },
      message: "Revisa la cantidad indicada.",
    };
  }

  try {
    await updateCartItemQuantity(user.id, cartItemId, quantityResult.value);
    revalidatePath("/cart");
    return {
      status: "success",
      message: "Cantidad actualizada.",
    };
  } catch (error) {
    if (error instanceof CartError) {
      return { status: "error", message: error.message };
    }

    console.error("No se pudo actualizar la cantidad del carrito", error);
    return {
      status: "error",
      message: "No se pudo actualizar la cantidad. Intenta nuevamente.",
    };
  }
}

export async function removeCartItemAction(
  _prevState: CartActionState,
  formData: FormData,
): Promise<CartActionState> {
  const user = await requireUser();
  const cartItemId = getRawValue(formData, "cartItemId");

  if (!isValidUuid(cartItemId)) {
    return {
      status: "error",
      message: "El artículo del carrito no es válido.",
    };
  }

  try {
    await removeCartItem(user.id, cartItemId);
    revalidatePath("/cart");
    return {
      status: "success",
      message: "Producto eliminado del carrito.",
    };
  } catch (error) {
    if (error instanceof CartError) {
      return { status: "error", message: error.message };
    }

    console.error("No se pudo eliminar el producto del carrito", error);
    return {
      status: "error",
      message: "No se pudo eliminar el producto. Intenta nuevamente.",
    };
  }
}
