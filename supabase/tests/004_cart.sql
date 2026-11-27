-- Pruebas de carrito, pertenencia y validación de disponibilidad (Fase 5).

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
    '88888888-8888-8888-8888-888888888888',
    'authenticated', 'authenticated', 'cart-a@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Cliente Carrito A","phone":"+573001112233"}', now(), now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '77777777-7777-7777-7777-777777777777',
    'authenticated', 'authenticated', 'cart-b@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Cliente Carrito B","phone":"+573004445566"}', now(), now()
  );

insert into public.categories (id, name, slug, is_active)
values (
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'Categoría Carrito', 'categoria-carrito', true
);

insert into public.products (id, category_id, name, slug, price, is_active)
values
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Producto Carrito Activo', 'producto-carrito-activo', 1000.00, true
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Producto Carrito Inactivo', 'producto-carrito-inactivo', 2000.00, false
  );

insert into public.inventory (product_id, quantity_available)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 10),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 5);

-- ---------------------------------------------------------------------------
-- Cliente A
-- ---------------------------------------------------------------------------
reset role;
set local request.jwt.claims =
  '{"sub":"88888888-8888-8888-8888-888888888888","role":"authenticated"}';
set local role authenticated;

insert into public.carts (id, user_id)
values ('dddddddd-dddd-dddd-dddd-dddddddddddd', '88888888-8888-8888-8888-888888888888');

select is(
  (select count(*) from public.carts), 1::bigint,
  'el cliente A puede crear y consultar su carrito'
);

select throws_ok(
  $$ insert into public.carts (id, user_id)
     values ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '77777777-7777-7777-7777-777777777777') $$,
  '42501', null,
  'el cliente A no puede crear un carrito para otro usuario'
);

insert into public.cart_items (id, cart_id, product_id, quantity)
values (
  'ffffffff-ffff-ffff-ffff-ffffffffffff',
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
  2
);

select is(
  (select count(*) from public.cart_items), 1::bigint,
  'el cliente A puede agregar un producto disponible'
);

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 1) $$,
  '23505', null,
  'no se puede duplicar el mismo producto en el carrito'
);

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 0) $$,
  '23514', null,
  'la cantidad del carrito debe ser positiva'
);

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 11) $$,
  '42501', null,
  'no se puede agregar más cantidad que la disponible'
);

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 1) $$,
  '42501', null,
  'no se puede agregar un producto inactivo al carrito'
);

update public.cart_items
set quantity = 10
where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

select is(
  (select quantity from public.cart_items where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff'),
  10,
  'el cliente A puede actualizar la cantidad dentro de la disponibilidad'
);

select throws_ok(
  $$ update public.cart_items
     set quantity = 11
     where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff' $$,
  '42501', null,
  'no se puede actualizar la cantidad por encima de la disponibilidad'
);

-- ---------------------------------------------------------------------------
-- Cliente B
-- ---------------------------------------------------------------------------
reset role;
set local request.jwt.claims =
  '{"sub":"77777777-7777-7777-7777-777777777777","role":"authenticated"}';
set local role authenticated;

insert into public.carts (id, user_id)
values ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '77777777-7777-7777-7777-777777777777');

select is(
  (select count(*) from public.carts), 1::bigint,
  'el cliente B solo ve su propio carrito'
);

select is(
  (select count(*) from public.carts where id = 'dddddddd-dddd-dddd-dddd-dddddddddddd'),
  0::bigint,
  'el cliente B no puede consultar el carrito del cliente A'
);

select is(
  (select count(*) from public.cart_items), 0::bigint,
  'el cliente B no puede consultar artículos ajenos'
);

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 1) $$,
  '42501', null,
  'el cliente B no puede agregar artículos al carrito del cliente A'
);

update public.cart_items
set quantity = 1
where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

delete from public.cart_items
where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

select is(
  (select count(*) from public.cart_items), 0::bigint,
  'el cliente B no puede modificar ni eliminar artículos ajenos'
);

-- ---------------------------------------------------------------------------
-- Cliente A: verificación final
-- ---------------------------------------------------------------------------
reset role;
set local request.jwt.claims =
  '{"sub":"88888888-8888-8888-8888-888888888888","role":"authenticated"}';
set local role authenticated;

select is(
  (select quantity from public.cart_items where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff'),
  10,
  'la cantidad del cliente A permanece intacta'
);

delete from public.cart_items
where id = 'ffffffff-ffff-ffff-ffff-ffffffffffff';

select is(
  (select count(*) from public.cart_items), 0::bigint,
  'el cliente A puede eliminar su propio artículo'
);

update public.carts
set status = 'converted'
where id = 'dddddddd-dddd-dddd-dddd-dddddddddddd';

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 1) $$,
  '42501', null,
  'no se puede modificar un carrito que ya no está activo'
);

select * from finish();
rollback;
