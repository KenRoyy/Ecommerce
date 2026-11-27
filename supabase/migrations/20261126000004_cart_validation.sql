-- Fase 5: validación de disponibilidad en el carrito.
-- Las políticas anteriores permitían escribir artículos de productos inactivos
-- o cantidades superiores al inventario mediante la API directa. Estas reglas
-- complementan la validación del servidor y protegen la operación en la base.

drop policy if exists "cart_items_insert_own" on public.cart_items;
drop policy if exists "cart_items_update_own" on public.cart_items;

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
    and exists (
      select 1
      from public.products p
      where p.id = cart_items.product_id
        and p.is_active
    )
    and exists (
      select 1
      from public.inventory i
      where i.product_id = cart_items.product_id
        and i.quantity_available >= cart_items.quantity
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
    and exists (
      select 1
      from public.products p
      where p.id = cart_items.product_id
        and p.is_active
    )
    and exists (
      select 1
      from public.inventory i
      where i.product_id = cart_items.product_id
        and i.quantity_available >= cart_items.quantity
    )
  );
