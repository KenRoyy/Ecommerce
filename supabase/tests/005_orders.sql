-- Pruebas de pedidos, inventario e idempotencia (Fase 6).

begin;

set local search_path = public, extensions;
create extension if not exists pgtap with schema extensions;

select no_plan();

insert into auth.users (
  instance_id, id, aud, role, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    '66666666-6666-6666-6666-666666666661',
    'authenticated', 'authenticated', 'orders-a@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Cliente Pedidos A","phone":"+573001112233"}', now(), now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '66666666-6666-6666-6666-666666666662',
    'authenticated', 'authenticated', 'orders-b@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Cliente Pedidos B","phone":"+573004445566"}', now(), now()
  );

insert into public.categories (id, name, slug, is_active)
values (
  'cccccccc-cccc-cccc-cccc-ccccccccccc6',
  'Categoría Pedidos', 'categoria-pedidos', true
);

insert into public.products (id, category_id, name, slug, price, is_active)
values
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    'cccccccc-cccc-cccc-cccc-ccccccccccc6',
    'Producto Pedido Uno', 'producto-pedido-uno', 1000.00, true
  ),
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
    'cccccccc-cccc-cccc-cccc-ccccccccccc6',
    'Producto Pedido Dos', 'producto-pedido-dos', 2500.00, true
  ),
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    'cccccccc-cccc-cccc-cccc-ccccccccccc6',
    'Producto Pedido Inactivo', 'producto-pedido-inactivo', 500.00, true
  );

insert into public.inventory (product_id, quantity_available)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 5),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 10),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 5);

-- ---------------------------------------------------------------------------
-- Cliente A: carrito con dos productos
-- ---------------------------------------------------------------------------
reset role;
set local request.jwt.claims =
  '{"sub":"66666666-6666-6666-6666-666666666661","role":"authenticated"}';
set local role authenticated;

insert into public.carts (id, user_id)
values (
  'dddddddd-dddd-dddd-dddd-ddddddddddd6',
  '66666666-6666-6666-6666-666666666661'
);

insert into public.cart_items (id, cart_id, product_id, quantity)
values
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee1',
    'dddddddd-dddd-dddd-dddd-ddddddddddd6',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    2
  ),
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2',
    'dddddddd-dddd-dddd-dddd-ddddddddddd6',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
    1
  );

-- ---------------------------------------------------------------------------
-- Inventario insuficiente: no se crea pedido ni se descuenta stock
-- ---------------------------------------------------------------------------
reset role;
update public.inventory
set quantity_available = 1
where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1';

set local request.jwt.claims =
  '{"sub":"66666666-6666-6666-6666-666666666661","role":"authenticated"}';
set local role authenticated;

select throws_ok(
  $$ select public.create_order_from_cart('order-key-stock') $$,
  'P1005', null,
  'no se crea un pedido sin existencias suficientes'
);

select is(
  (select count(*) from public.orders),
  0::bigint,
  'el intento fallido no deja pedidos'
);

select is(
  (
    select quantity_available
    from public.inventory
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  1,
  'el intento fallido no modifica el inventario'
);

select is(
  (
    select status
    from public.carts
    where id = 'dddddddd-dddd-dddd-dddd-ddddddddddd6'
  ),
  'active',
  'el carrito sigue activo tras un intento fallido'
);

reset role;
update public.inventory
set quantity_available = 5
where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1';

set local request.jwt.claims =
  '{"sub":"66666666-6666-6666-6666-666666666661","role":"authenticated"}';
set local role authenticated;

-- ---------------------------------------------------------------------------
-- Creación correcta del pedido
-- ---------------------------------------------------------------------------
select public.create_order_from_cart('order-key-1');

select is(
  (select count(*) from public.orders),
  1::bigint,
  'se crea un pedido desde el carrito activo'
);

select is(
  (
    select user_id
    from public.orders
    where idempotency_key = 'order-key-1'
  ),
  '66666666-6666-6666-6666-666666666661'::uuid,
  'el pedido pertenece al usuario autenticado'
);

select is(
  (
    select status
    from public.orders
    where idempotency_key = 'order-key-1'
  ),
  'pending',
  'el pedido inicia pendiente de pago'
);

select is(
  (
    select subtotal
    from public.orders
    where idempotency_key = 'order-key-1'
  ),
  4500.00::numeric,
  'el subtotal se calcula con los precios de la base de datos'
);

select is(
  (
    select total
    from public.orders
    where idempotency_key = 'order-key-1'
  ),
  4500.00::numeric,
  'el total se calcula en el servidor'
);

select is(
  (select count(*) from public.order_items),
  2::bigint,
  'se generan los elementos del pedido'
);

select is(
  (
    select product_name
    from public.order_items
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  'Producto Pedido Uno',
  'el elemento conserva el nombre histórico del producto'
);

select is(
  (
    select unit_price
    from public.order_items
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  1000.00::numeric,
  'el elemento conserva el precio histórico del producto'
);

select is(
  (
    select subtotal
    from public.order_items
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  2000.00::numeric,
  'el subtotal del elemento se calcula en el servidor'
);

select is(
  (
    select quantity_available
    from public.inventory
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  3,
  'el inventario se descuenta al crear el pedido'
);

select is(
  (
    select quantity_available
    from public.inventory
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2'
  ),
  9,
  'se descuenta cada producto del pedido'
);

select is(
  (
    select status
    from public.carts
    where id = 'dddddddd-dddd-dddd-dddd-ddddddddddd6'
  ),
  'converted',
  'el carrito se marca como convertido'
);

-- ---------------------------------------------------------------------------
-- Idempotencia: la misma clave no duplica el pedido ni el inventario
-- ---------------------------------------------------------------------------
select is(
  public.create_order_from_cart('order-key-1'),
  (
    select id
    from public.orders
    where idempotency_key = 'order-key-1'
  ),
  'la misma clave devuelve el mismo pedido'
);

select is(
  (select count(*) from public.orders),
  1::bigint,
  'la misma clave no crea pedidos duplicados'
);

select is(
  (
    select quantity_available
    from public.inventory
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  3,
  'la misma clave no descuenta el inventario dos veces'
);

-- ---------------------------------------------------------------------------
-- Datos históricos: los cambios posteriores del producto no alteran el pedido
-- ---------------------------------------------------------------------------
reset role;
update public.products
set name = 'Producto Pedido Uno Actualizado',
    price = 9999.00
where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1';

set local request.jwt.claims =
  '{"sub":"66666666-6666-6666-6666-666666666661","role":"authenticated"}';
set local role authenticated;

select is(
  (
    select product_name
    from public.order_items
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  'Producto Pedido Uno',
  'el nombre histórico no cambia con el producto'
);

select is(
  (
    select unit_price
    from public.order_items
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'
  ),
  1000.00::numeric,
  'el precio histórico no cambia con el producto'
);

select throws_ok(
  $$ update public.orders set total = 0 where idempotency_key = 'order-key-1' $$,
  '42501', null,
  'el cliente no puede modificar los totales del pedido'
);

select throws_ok(
  $$ select public.create_order_from_cart('order-key-no-cart') $$,
  'P1002', null,
  'no se puede crear un pedido sin carrito activo'
);

-- ---------------------------------------------------------------------------
-- Cliente B: aislamiento entre usuarios y validaciones de carrito
-- ---------------------------------------------------------------------------
reset role;
set local request.jwt.claims =
  '{"sub":"66666666-6666-6666-6666-666666666662","role":"authenticated"}';
set local role authenticated;

select is(
  (select count(*) from public.orders),
  0::bigint,
  'el cliente B no puede consultar pedidos ajenos'
);

select is(
  (select count(*) from public.order_items),
  0::bigint,
  'el cliente B no puede consultar elementos ajenos'
);

select throws_ok(
  $$ select public.create_order_from_cart('order-key-b-no-cart') $$,
  'P1002', null,
  'el cliente B no puede crear un pedido sin carrito'
);

insert into public.carts (id, user_id)
values (
  'dddddddd-dddd-dddd-dddd-ddddddddddd7',
  '66666666-6666-6666-6666-666666666662'
);

select throws_ok(
  $$ select public.create_order_from_cart('order-key-b-empty') $$,
  'P1003', null,
  'no se crea un pedido con carrito vacío'
);

select is(
  (select count(*) from public.orders),
  0::bigint,
  'el carrito vacío no crea pedidos'
);

select is(
  (
    select status
    from public.carts
    where id = 'dddddddd-dddd-dddd-dddd-ddddddddddd7'
  ),
  'active',
  'el carrito vacío permanece activo'
);

-- Producto inactivo: se inserta el artículo como administrador de la base
-- para poder probar la validación de la función.
reset role;
insert into public.cart_items (id, cart_id, product_id, quantity)
values (
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee7',
  'dddddddd-dddd-dddd-dddd-ddddddddddd7',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  1
);

update public.products
set is_active = false
where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3';

set local request.jwt.claims =
  '{"sub":"66666666-6666-6666-6666-666666666662","role":"authenticated"}';
set local role authenticated;

select throws_ok(
  $$ select public.create_order_from_cart('order-key-b-inactive') $$,
  'P1004', null,
  'no se crea un pedido con productos inactivos'
);

select is(
  (select count(*) from public.orders),
  0::bigint,
  'el producto inactivo no crea pedidos'
);

reset role;
select is(
  (
    select quantity_available
    from public.inventory
    where product_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3'
  ),
  5,
  'el producto inactivo no modifica el inventario'
);

set local request.jwt.claims =
  '{"sub":"66666666-6666-6666-6666-666666666662","role":"authenticated"}';
set local role authenticated;

select throws_ok(
  $$ insert into public.orders (user_id, status, subtotal, total, idempotency_key)
     values (
       '66666666-6666-6666-6666-666666666662',
       'pending', 0, 0, 'direct-insert'
     ) $$,
  '42501', null,
  'el cliente no puede insertar pedidos directamente'
);

-- ---------------------------------------------------------------------------
-- Rol anónimo: sin permiso para ejecutar la función
-- ---------------------------------------------------------------------------
reset role;
set local role anon;

select throws_ok(
  $$ select public.create_order_from_cart('order-key-anon') $$,
  '42501', null,
  'el rol anónimo no puede ejecutar la creación de pedidos'
);

select * from finish();
rollback;
