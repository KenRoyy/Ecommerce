-- Fase 2: esquema inicial de la tienda.
-- Importes monetarios con numeric(12,2): precisión exacta, nunca punto flotante.
-- Moneda de la integración: COP (peso colombiano).

-- ---------------------------------------------------------------------------
-- Función genérica para mantener updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Roles y perfiles
-- ---------------------------------------------------------------------------
create table public.roles (
  id smallint generated always as identity primary key,
  name text not null unique,
  description text,
  constraint roles_name_format check (name ~ '^[a-z][a-z0-9_]*$')
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (
    full_name is null or char_length(btrim(full_name)) between 1 and 120
  ),
  constraint profiles_phone_length check (
    phone is null or char_length(btrim(phone)) between 5 and 30
  )
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role_id smallint not null references public.roles (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create index user_roles_role_id_idx on public.user_roles (role_id);

-- ---------------------------------------------------------------------------
-- Catálogo
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_not_blank check (btrim(name) <> ''),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(12, 2) not null,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_not_blank check (btrim(name) <> ''),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint products_price_non_negative check (price >= 0)
);

create index products_category_id_idx on public.products (category_id);
create index products_active_idx on public.products (id) where is_active;

create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products (id) on delete cascade,
  quantity_available integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint inventory_quantity_non_negative check (quantity_available >= 0)
);

-- ---------------------------------------------------------------------------
-- Carrito
-- ---------------------------------------------------------------------------
create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint carts_status_valid check (status in ('active', 'converted', 'abandoned'))
);

create unique index carts_one_active_per_user_idx
  on public.carts (user_id)
  where status = 'active';

create index carts_user_id_idx on public.carts (user_id);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cart_items_quantity_positive check (quantity > 0),
  constraint cart_items_unique_product unique (cart_id, product_id)
);

create index cart_items_cart_id_idx on public.cart_items (cart_id);
create index cart_items_product_id_idx on public.cart_items (product_id);

-- ---------------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  status text not null default 'pending',
  subtotal numeric(12, 2) not null,
  total numeric(12, 2) not null,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_status_valid check (
    status in ('pending', 'confirmed', 'cancelled', 'refunded')
  ),
  constraint orders_subtotal_non_negative check (subtotal >= 0),
  constraint orders_total_non_negative check (total >= 0),
  constraint orders_total_gte_subtotal check (total >= subtotal),
  constraint orders_idempotency_key_not_blank check (btrim(idempotency_key) <> ''),
  constraint orders_user_idempotency_unique unique (user_id, idempotency_key)
);

create index orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);

create index orders_status_idx on public.orders (status);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  product_name text not null,
  unit_price numeric(12, 2) not null,
  quantity integer not null,
  subtotal numeric(12, 2) not null,
  constraint order_items_product_name_not_blank check (btrim(product_name) <> ''),
  constraint order_items_unit_price_non_negative check (unit_price >= 0),
  constraint order_items_quantity_positive check (quantity > 0),
  constraint order_items_subtotal_non_negative check (subtotal >= 0),
  constraint order_items_subtotal_matches check (subtotal = unit_price * quantity),
  constraint order_items_unique_product unique (order_id, product_id)
);

create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);

-- ---------------------------------------------------------------------------
-- Pagos y webhooks
-- ---------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  provider text not null default 'mercadopago',
  provider_payment_id text,
  status text not null default 'pending',
  amount numeric(12, 2) not null,
  currency varchar(3) not null default 'COP',
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payments_provider_not_blank check (btrim(provider) <> ''),
  constraint payments_status_valid check (
    status in ('pending', 'approved', 'rejected', 'cancelled', 'refunded')
  ),
  constraint payments_amount_non_negative check (amount >= 0),
  constraint payments_currency_format check (currency ~ '^[A-Z]{3}$'),
  constraint payments_idempotency_key_not_blank check (btrim(idempotency_key) <> ''),
  constraint payments_provider_idempotency_unique unique (provider, idempotency_key)
);

create unique index payments_provider_payment_id_unique_idx
  on public.payments (provider, provider_payment_id)
  where provider_payment_id is not null;

create index payments_order_id_idx on public.payments (order_id);
create index payments_status_idx on public.payments (status);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text,
  event_type text,
  processing_status text not null default 'received',
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  constraint webhook_events_provider_not_blank check (btrim(provider) <> ''),
  constraint webhook_events_status_valid check (
    processing_status in ('received', 'processed', 'failed', 'ignored')
  ),
  constraint webhook_events_payload_object check (jsonb_typeof(payload) = 'object')
);

create unique index webhook_events_provider_event_id_unique_idx
  on public.webhook_events (provider, event_id)
  where event_id is not null;

create index webhook_events_received_at_idx
  on public.webhook_events (received_at desc);

create index webhook_events_processing_status_idx
  on public.webhook_events (processing_status);

-- ---------------------------------------------------------------------------
-- Triggers de updated_at
-- ---------------------------------------------------------------------------
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger inventory_set_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

create trigger carts_set_updated_at
  before update on public.carts
  for each row execute function public.set_updated_at();

create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();
