import { createClient } from "@/lib/supabase/server";
import { isValidCategorySlug } from "@/lib/validations/catalog";

export type CatalogProduct = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_active: boolean;
  quantity_available: number | null;
};

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type CatalogSort = "name" | "price_asc" | "price_desc";

export async function listCategories(includeInactive = false): Promise<CatalogCategory[]> {
  const supabase = await createClient();
  let query = supabase.from("categories").select("id, name, slug, description");

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query.order("name", { ascending: true });

  if (error) {
    throw new Error("No se pudo cargar las categorías.");
  }

  return (data ?? []).map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
  }));
}

export async function listProducts(options: {
  categorySlug?: string;
  includeInactive?: boolean;
  search?: string;
  sort?: CatalogSort;
} = {}): Promise<CatalogProduct[]> {
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("id, category_id, name, slug, description, price, image_url, is_active");

  if (!options.includeInactive) {
    query = query.eq("is_active", true);
  }

  const search = options.search?.trim().slice(0, 80);

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  if (options.sort === "price_asc") {
    query = query
      .order("price", { ascending: true })
      .order("name", { ascending: true });
  } else if (options.sort === "price_desc") {
    query = query
      .order("price", { ascending: false })
      .order("name", { ascending: true });
  } else {
    query = query.order("name", { ascending: true });
  }

  const { data, error } = await query;

  if (error) {
    throw new Error("No se pudo cargar el catálogo.");
  }

  const products: CatalogProduct[] = (data ?? []).map((product) => ({
    id: product.id,
    category_id: product.category_id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price,
    image_url: product.image_url,
    is_active: product.is_active,
    quantity_available: null,
  }));

  const productIds = products.map((product) => product.id);
  let inventoryByProduct = new Map<string, number | null>();

  if (productIds.length > 0) {
    const { data: inventory, error: inventoryError } = await supabase
      .from("inventory")
      .select("product_id, quantity_available")
      .in("product_id", productIds);

    if (inventoryError) {
      throw new Error("No se pudo cargar el inventario.");
    }

    inventoryByProduct = new Map(
      (inventory ?? []).map((row) => [row.product_id, row.quantity_available]),
    );
  }

  const catalogProducts: CatalogProduct[] = products.map((product) => ({
    ...product,
    quantity_available: inventoryByProduct.get(product.id) ?? null,
  }));

  if (!options.categorySlug) {
    return catalogProducts;
  }

  if (!isValidCategorySlug(options.categorySlug)) {
    return [];
  }

  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id, name, slug, description")
    .eq("slug", options.categorySlug)
    .maybeSingle();

  if (categoryError) {
    throw new Error("No se pudo cargar la categoría.");
  }

  if (!category) {
    return [];
  }

  return catalogProducts.filter((product) => product.category_id === category.id);
}

export async function getPublicProductBySlug(
  slug: string,
): Promise<CatalogProduct | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("id, category_id, name, slug, description, price, image_url, is_active")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error("No se pudo cargar el producto.");
  }

  if (!data) {
    return null;
  }

  const product: CatalogProduct = {
    id: data.id,
    category_id: data.category_id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    price: data.price,
    image_url: data.image_url,
    is_active: data.is_active,
    quantity_available: null,
  };

  const { data: inventory, error: inventoryError } = await supabase
    .from("inventory")
    .select("product_id, quantity_available")
    .eq("product_id", product.id);

  if (inventoryError) {
    throw new Error("No se pudo cargar el inventario.");
  }

  product.quantity_available = inventory[0]?.quantity_available ?? null;

  return product;
}

export async function listAdminProducts(): Promise<CatalogProduct[]> {
  return listProducts({ includeInactive: true });
}
