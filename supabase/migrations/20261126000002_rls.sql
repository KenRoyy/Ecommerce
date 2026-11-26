-- Fase 2: Row Level Security, funciones de autorización y permisos.
-- Principio: denegar por defecto; el frontend nunca es fuente de autorización.

-- ---------------------------------------------------------------------------
-- Helper de autorización
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = (select auth.uid())
      and r.name = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

revoke all on function public.set_updated_at() from public;

-- ---------------------------------------------------------------------------
-- RLS en todas las tablas expuestas
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.inventory enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;

-- ---------------------------------------------------------------------------
-- Perfiles
-- ---------------------------------------------------------------------------
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles_select_admin"
  on public.profiles for select to authenticated
  using (public.is_admin());

create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Roles y asignaciones
-- Los clientes solo pueden leer. La asignación queda reservada al servidor.
-- ---------------------------------------------------------------------------
create policy "roles_select_authenticated"
  on public.roles for select to authenticated
  using (true);

create policy "user_roles_select_own"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "user_roles_select_admin"
  on public.user_roles for select to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Categorías
-- ---------------------------------------------------------------------------
create policy "categories_select_active"
  on public.categories for select to anon, authenticated
  using (is_active);

create policy "categories_select_admin"
  on public.categories for select to authenticated
  using (public.is_admin());

create policy "categories_insert_admin"
  on public.categories for insert to authenticated
  with check (public.is_admin());

create policy "categories_update_admin"
  on public.categories for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "categories_delete_admin"
  on public.categories for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Productos
-- ---------------------------------------------------------------------------
create policy "products_select_active"
  on public.products for select to anon, authenticated
  using (is_active);

create policy "products_select_admin"
  on public.products for select to authenticated
  using (public.is_admin());

create policy "products_insert_admin"
  on public.products for insert to authenticated
  with check (public.is_admin());

create policy "products_update_admin"
  on public.products for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "products_delete_admin"
  on public.products for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Inventario
-- Lectura pública solo para productos activos; escritura solo administradores.
-- ---------------------------------------------------------------------------
create policy "inventory_select_active_products"
  on public.inventory for select to anon, authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = inventory.product_id
        and p.is_active
    )
  );

create policy "inventory_select_admin"
  on public.inventory for select to authenticated
  using (public.is_admin());

create policy "inventory_insert_admin"
  on public.inventory for insert to authenticated
  with check (public.is_admin());

create policy "inventory_update_admin"
  on public.inventory for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "inventory_delete_admin"
  on public.inventory for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Carrito
-- ---------------------------------------------------------------------------
create policy "carts_select_own"
  on public.carts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "carts_insert_own"
  on public.carts for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "carts_update_own"
  on public.carts for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "carts_delete_own"
  on public.carts for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "cart_items_select_own"
  on public.cart_items for select to authenticated
  using (
    exists (
      select 1
      from public.carts c
      where c.id = cart_items.cart_id
        and c.user_id = (select auth.uid())
    )
  );

create policy "cart_items_insert_own"
  on public.cart_items for insert to authenticated
  with check (
    exists (
      select 1
      from public.carts c
      where c.id = cart_items.cart_id
        and c.user_id = (select auth.uid())
        and c.status = 'active'
    )
  );

create policy "cart_items_update_own"
  on public.cart_items for update to authenticated
  using (
    exists (
      select 1
      from public.carts c
      where c.id = cart_items.cart_id
        and c.user_id = (select auth.uid())
        and c.status = 'active'
    )
  )
  with check (
    exists (
      select 1
      from public.carts c
      where c.id = cart_items.cart_id
        and c.user_id = (select auth.uid())
        and c.status = 'active'
    )
  );

create policy "cart_items_delete_own"
  on public.cart_items for delete to authenticated
  using (
    exists (
      select 1
      from public.carts c
      where c.id = cart_items.cart_id
        and c.user_id = (select auth.uid())
        and c.status = 'active'
    )
  );

-- ---------------------------------------------------------------------------
-- Pedidos, elementos y pagos
-- Solo lectura para el propietario o un administrador.
-- La creación y los cambios de estado se harán en funciones controladas del
-- servidor, nunca con escrituras directas del cliente.
-- ---------------------------------------------------------------------------
create policy "orders_select_own"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()));

create policy "orders_select_admin"
  on public.orders for select to authenticated
  using (public.is_admin());

create policy "order_items_select_own"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id = (select auth.uid())
    )
  );

create policy "order_items_select_admin"
  on public.order_items for select to authenticated
  using (public.is_admin());

create policy "payments_select_own"
  on public.payments for select to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = payments.order_id
        and o.user_id = (select auth.uid())
    )
  );

create policy "payments_select_admin"
  on public.payments for select to authenticated
  using (public.is_admin());

-- webhook_events: RLS activo y sin políticas para clientes.
-- Solo service_role (servidor) puede leer o escribir.

-- ---------------------------------------------------------------------------
-- Permisos explícitos (mínimo privilegio)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.roles from anon, authenticated;
revoke all on table public.user_roles from anon, authenticated;
revoke all on table public.categories from anon, authenticated;
revoke all on table public.products from anon, authenticated;
revoke all on table public.inventory from anon, authenticated;
revoke all on table public.carts from anon, authenticated;
revoke all on table public.cart_items from anon, authenticated;
revoke all on table public.orders from anon, authenticated;
revoke all on table public.order_items from anon, authenticated;
revoke all on table public.payments from anon, authenticated;
revoke all on table public.webhook_events from anon, authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select on table public.roles to authenticated;
grant select on table public.user_roles to authenticated;
grant select on table public.categories to anon, authenticated;
grant insert, update, delete on table public.categories to authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;
grant select on table public.inventory to anon, authenticated;
grant insert, update, delete on table public.inventory to authenticated;
grant select, insert, update, delete on table public.carts to authenticated;
grant select, insert, update, delete on table public.cart_items to authenticated;
grant select on table public.orders to authenticated;
grant select on table public.order_items to authenticated;
grant select on table public.payments to authenticated;

-- service_role es el rol de servidor: omite RLS y requiere permisos explícitos
-- para crear pedidos, procesar pagos y registrar webhooks.
grant all on table
  public.profiles,
  public.roles,
  public.user_roles,
  public.categories,
  public.products,
  public.inventory,
  public.carts,
  public.cart_items,
  public.orders,
  public.order_items,
  public.payments,
  public.webhook_events
to service_role;

grant usage, select on all sequences in schema public to service_role;
grant execute on function public.is_admin() to service_role;
