-- Fase 6: creación transaccional de pedidos desde el carrito.
-- El inventario se descuenta al crear el pedido. La liberación de existencias
-- para pedidos cancelados o pagos rechazados se definirá en la fase de pagos.

create or replace function public.create_order_from_cart(p_idempotency_key text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_idempotency_key text;
  v_cart_id uuid;
  v_order_id uuid;
  v_existing_order_id uuid;
  v_product_id uuid;
  v_quantity integer;
  v_product_name text;
  v_unit_price numeric(12, 2);
  v_is_active boolean;
  v_available integer;
  v_subtotal numeric(12, 2) := 0;
  v_total numeric(12, 2) := 0;
  v_item_count integer := 0;
begin
  if v_user_id is null then
    raise exception 'Debes iniciar sesión para crear un pedido.'
      using errcode = 'P1000';
  end if;

  if p_idempotency_key is null
     or btrim(p_idempotency_key) = ''
     or length(btrim(p_idempotency_key)) > 200 then
    raise exception 'La clave de idempotencia no es válida.'
      using errcode = 'P1001';
  end if;

  v_idempotency_key := btrim(p_idempotency_key);

  select id into v_existing_order_id
  from public.orders
  where user_id = v_user_id
    and idempotency_key = v_idempotency_key;

  if v_existing_order_id is not null then
    return v_existing_order_id;
  end if;

  select id into v_cart_id
  from public.carts
  where user_id = v_user_id
    and status = 'active'
  for update;

  if v_cart_id is null then
    -- Un reintento concurrente pudo haber creado ya el pedido.
    select id into v_existing_order_id
    from public.orders
    where user_id = v_user_id
      and idempotency_key = v_idempotency_key;

    if v_existing_order_id is not null then
      return v_existing_order_id;
    end if;

    raise exception 'No hay un carrito activo para confirmar.'
      using errcode = 'P1002';
  end if;

  select id into v_existing_order_id
  from public.orders
  where user_id = v_user_id
    and idempotency_key = v_idempotency_key;

  if v_existing_order_id is not null then
    return v_existing_order_id;
  end if;

  -- Bloquea los artículos para que no cambien durante la creación del pedido.
  perform 1
  from public.cart_items
  where cart_id = v_cart_id
  order by product_id
  for update;

  select count(*) into v_item_count
  from public.cart_items
  where cart_id = v_cart_id;

  if v_item_count = 0 then
    raise exception 'El carrito está vacío.'
      using errcode = 'P1003';
  end if;

  v_item_count := 0;

  insert into public.orders (user_id, status, subtotal, total, idempotency_key)
  values (v_user_id, 'pending', 0, 0, v_idempotency_key)
  on conflict (user_id, idempotency_key) do nothing
  returning id into v_order_id;

  if v_order_id is null then
    select id into v_existing_order_id
    from public.orders
    where user_id = v_user_id
      and idempotency_key = v_idempotency_key;

    if v_existing_order_id is not null then
      return v_existing_order_id;
    end if;

    raise exception 'No se pudo crear el pedido.'
      using errcode = 'P1006';
  end if;

  for v_product_id, v_quantity in
    select ci.product_id, ci.quantity
    from public.cart_items ci
    where ci.cart_id = v_cart_id
    order by ci.product_id
  loop
    select p.name, p.price, p.is_active
    into v_product_name, v_unit_price, v_is_active
    from public.products p
    where p.id = v_product_id
    for update;

    if not found then
      raise exception 'Uno de los productos ya no está disponible.'
        using errcode = 'P1004';
    end if;

    if not v_is_active then
      raise exception 'Uno de los productos ya no está disponible.'
        using errcode = 'P1004';
    end if;

    select i.quantity_available
    into v_available
    from public.inventory i
    where i.product_id = v_product_id
    for update;

    if not found then
      raise exception 'Uno de los productos ya no está disponible.'
        using errcode = 'P1004';
    end if;

    if v_available < v_quantity then
      raise exception 'No hay existencias suficientes para completar el pedido.'
        using errcode = 'P1005';
    end if;

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      unit_price,
      quantity,
      subtotal
    )
    values (
      v_order_id,
      v_product_id,
      v_product_name,
      v_unit_price,
      v_quantity,
      v_unit_price * v_quantity
    );

    update public.inventory
    set quantity_available = quantity_available - v_quantity,
        updated_at = now()
    where product_id = v_product_id;

    v_subtotal := v_subtotal + (v_unit_price * v_quantity);
    v_item_count := v_item_count + 1;
  end loop;

  v_total := v_subtotal;

  update public.orders
  set subtotal = v_subtotal,
      total = v_total,
      updated_at = now()
  where id = v_order_id;

  update public.carts
  set status = 'converted',
      updated_at = now()
  where id = v_cart_id;

  return v_order_id;
end;
$$;

revoke all on function public.create_order_from_cart(text) from public;
revoke all on function public.create_order_from_cart(text) from anon;
grant execute on function public.create_order_from_cart(text) to authenticated;
grant execute on function public.create_order_from_cart(text) to service_role;

comment on function public.create_order_from_cart(text) is
  'Crea un pedido desde el carrito activo del usuario autenticado, descuenta inventario y aplica idempotencia por clave.';
