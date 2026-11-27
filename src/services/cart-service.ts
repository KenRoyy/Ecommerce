import { createClient } from "@/lib/supabase/server";

export type CartItem = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string | null;
  unitPrice: number | null;
  quantity: number;
  subtotal: number | null;
  quantityAvailable: number | null;
  imageUrl: string | null;
  isAvailable: boolean;
  hasEnoughStock: boolean;
};

export type CartSummary = {
  cartId: string | null;
  items: CartItem[];
  total: number;
  itemCount: number;
};

export class CartError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CartError";
  }
}

type ServerClient = Awaited<ReturnType<typeof createClient>>;

type OwnedCartItem = {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
};

async function getOrCreateActiveCart(
  supabase: ServerClient,
  userId: string,
): Promise<string> {
  const { data: existing, error: existingError } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (existingError) {
    throw new Error("No se pudo cargar el carrito.");
  }

  if (existing) {
    return existing.id;
  }

  const { data: created, error: createError } = await supabase
    .from("carts")
    .insert({ user_id: userId, status: "active" })
    .select("id")
    .single();

  if (createError) {
    if (createError.code === "23505") {
      const { data: retry, error: retryError } = await supabase
        .from("carts")
        .select("id")
        .eq("user_id", userId)
        .eq("status", "active")
        .maybeSingle();

      if (!retryError && retry) {
        return retry.id;
      }
    }

    throw new Error("No se pudo crear el carrito.");
  }

  return created.id;
}

async function getOwnedActiveCartItem(
  supabase: ServerClient,
  userId: string,
  cartItemId: string,
): Promise<OwnedCartItem | null> {
  const { data: item, error: itemError } = await supabase
    .from("cart_items")
    .select("id, cart_id, product_id, quantity")
    .eq("id", cartItemId)
    .maybeSingle();

  if (itemError) {
    throw new Error("No se pudo cargar el artículo del carrito.");
  }

  if (!item) {
    return null;
  }

  const { data: cart, error: cartError } = await supabase
    .from("carts")
    .select("id")
    .eq("id", item.cart_id)
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (cartError) {
    throw new Error("No se pudo verificar el carrito.");
  }

  if (!cart) {
    return null;
  }

  return item;
}

export async function getCart(userId: string): Promise<CartSummary> {
  const supabase = await createClient();

  const { data: cart, error: cartError } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (cartError) {
    throw new Error("No se pudo cargar el carrito.");
  }

  if (!cart) {
    return { cartId: null, items: [], total: 0, itemCount: 0 };
  }

  const { data: rows, error: itemsError } = await supabase
    .from("cart_items")
    .select("id, product_id, quantity")
    .eq("cart_id", cart.id)
    .order("created_at", { ascending: true });

  if (itemsError) {
    throw new Error("No se pudieron cargar los artículos del carrito.");
  }

  if (!rows || rows.length === 0) {
    return { cartId: cart.id, items: [], total: 0, itemCount: 0 };
  }

  const productIds = [...new Set(rows.map((row) => row.product_id))];

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, name, slug, price, image_url, is_active")
    .in("id", productIds);

  if (productsError) {
    throw new Error("No se pudieron cargar los productos del carrito.");
  }

  const { data: inventory, error: inventoryError } = await supabase
    .from("inventory")
    .select("product_id, quantity_available")
    .in("product_id", productIds);

  if (inventoryError) {
    throw new Error("No se pudo cargar la disponibilidad del carrito.");
  }

  const productById = new Map((products ?? []).map((product) => [product.id, product]));
  const inventoryByProduct = new Map(
    (inventory ?? []).map((row) => [row.product_id, row.quantity_available]),
  );

  const items: CartItem[] = rows.map((row) => {
    const product = productById.get(row.product_id);
    const quantityAvailable = inventoryByProduct.get(row.product_id) ?? null;
    const isAvailable = product?.is_active === true;
    const unitPrice = product?.price ?? null;
    const subtotal =
      isAvailable && unitPrice !== null
        ? Math.round(unitPrice * row.quantity * 100) / 100
        : null;

    return {
      id: row.id,
      productId: row.product_id,
      productName: product?.name ?? "Producto no disponible",
      productSlug: product?.slug ?? null,
      unitPrice,
      quantity: row.quantity,
      subtotal,
      quantityAvailable,
      imageUrl: product?.image_url ?? null,
      isAvailable,
      hasEnoughStock:
        isAvailable && quantityAvailable !== null && quantityAvailable >= row.quantity,
    };
  });

  const total = Math.round(
    items.reduce((sum, item) => sum + (item.subtotal ?? 0), 0) * 100,
  ) / 100;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { cartId: cart.id, items, total, itemCount };
}

export async function addProductToCart(
  userId: string,
  productId: string,
  quantity: number,
): Promise<void> {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId)
    .eq("is_active", true)
    .maybeSingle();

  if (productError) {
    throw new Error("No se pudo verificar el producto.");
  }

  if (!product) {
    throw new CartError("El producto no está disponible.");
  }

  const { data: inventory, error: inventoryError } = await supabase
    .from("inventory")
    .select("quantity_available")
    .eq("product_id", productId)
    .maybeSingle();

  if (inventoryError) {
    throw new Error("No se pudo verificar el inventario.");
  }

  const available = inventory?.quantity_available ?? 0;

  if (available <= 0) {
    throw new CartError("No hay existencias disponibles.");
  }

  const cartId = await getOrCreateActiveCart(supabase, userId);

  const { data: existing, error: existingError } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cartId)
    .eq("product_id", productId)
    .maybeSingle();

  if (existingError) {
    throw new Error("No se pudo cargar el carrito.");
  }

  const newQuantity = (existing?.quantity ?? 0) + quantity;

  if (newQuantity > available) {
    throw new CartError(`Solo hay ${available} unidades disponibles.`);
  }

  if (existing) {
    const { error: updateError } = await supabase
      .from("cart_items")
      .update({ quantity: newQuantity })
      .eq("id", existing.id);

    if (updateError) {
      throw new Error("No se pudo actualizar el carrito.");
    }

    return;
  }

  const { error: insertError } = await supabase.from("cart_items").insert({
    cart_id: cartId,
    product_id: productId,
    quantity,
  });

  if (insertError) {
    throw new Error("No se pudo agregar el producto al carrito.");
  }
}

export async function updateCartItemQuantity(
  userId: string,
  cartItemId: string,
  quantity: number,
): Promise<void> {
  const supabase = await createClient();
  const item = await getOwnedActiveCartItem(supabase, userId, cartItemId);

  if (!item) {
    throw new CartError("El producto ya no está en el carrito.");
  }

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", item.product_id)
    .eq("is_active", true)
    .maybeSingle();

  if (productError) {
    throw new Error("No se pudo verificar el producto.");
  }

  if (!product) {
    throw new CartError("El producto no está disponible.");
  }

  const { data: inventory, error: inventoryError } = await supabase
    .from("inventory")
    .select("quantity_available")
    .eq("product_id", item.product_id)
    .maybeSingle();

  if (inventoryError) {
    throw new Error("No se pudo verificar el inventario.");
  }

  const available = inventory?.quantity_available ?? 0;

  if (quantity > available) {
    throw new CartError(
      available > 0
        ? `Solo hay ${available} unidades disponibles.`
        : "No hay existencias disponibles.",
    );
  }

  const { error: updateError } = await supabase
    .from("cart_items")
    .update({ quantity })
    .eq("id", cartItemId)
    .eq("cart_id", item.cart_id);

  if (updateError) {
    throw new Error("No se pudo actualizar la cantidad.");
  }
}

export async function removeCartItem(
  userId: string,
  cartItemId: string,
): Promise<void> {
  const supabase = await createClient();
  const item = await getOwnedActiveCartItem(supabase, userId, cartItemId);

  if (!item) {
    return;
  }

  const { error: deleteError } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", cartItemId)
    .eq("cart_id", item.cart_id);

  if (deleteError) {
    throw new Error("No se pudo eliminar el producto del carrito.");
  }
}
