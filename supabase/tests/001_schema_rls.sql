-- Pruebas de integridad y RLS de la Fase 2.
-- Ejecutar con: npx supabase test db

begin;

set local search_path = public, extensions;
create extension if not exists pgtap with schema extensions;

select no_plan();

-- ---------------------------------------------------------------------------
-- Datos de prueba
-- ---------------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-1111-1111-111111111111',
    'authenticated', 'authenticated', 'customer-a@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Cliente A","phone":"+573001112233"}', now(), now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22222222-2222-2222-2222-222222222222',
    'authenticated', 'authenticated', 'customer-b@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Cliente B","phone":"+573004445566"}', now(), now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '33333333-3333-3333-3333-333333333333',
    'authenticated', 'authenticated', 'admin@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Administrador","phone":"+573007778899"}', now(), now()
  );

-- El trigger on_auth_user_created crea los perfiles y asigna customer.
-- El rol admin se asigna manualmente para la prueba.
insert into public.user_roles (user_id, role_id)
select '33333333-3333-3333-3333-333333333333'::uuid, id
from public.roles where name = 'admin'
on conflict (user_id, role_id) do nothing;

insert into public.categories (id, name, slug, is_active)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Categoría activa', 'categoria-activa', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'Categoría inactiva', 'categoria-inactiva', false);

insert into public.products (id, category_id, name, slug, price, is_active)
values
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    'Producto activo', 'producto-activo', 1000.00, true
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    'Producto inactivo', 'producto-inactivo', 2000.00, false
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    'Producto activo 2', 'producto-activo-2', 1500.00, true
  );

insert into public.inventory (product_id, quantity_available)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 10),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 5),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', 5);

insert into public.carts (id, user_id)
values
  ('cccccccc-cccc-cccc-cccc-ccccccccccc1', '11111111-1111-1111-1111-111111111111'),
  ('cccccccc-cccc-cccc-cccc-ccccccccccc2', '22222222-2222-2222-2222-222222222222');

insert into public.cart_items (cart_id, product_id, quantity)
values ('cccccccc-cccc-cccc-cccc-ccccccccccc1', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 2);

insert into public.orders (id, user_id, subtotal, total, idempotency_key)
values
  ('dddddddd-dddd-dddd-dddd-ddddddddddd1', '11111111-1111-1111-1111-111111111111', 2000.00, 2000.00, 'order-a'),
  ('dddddddd-dddd-dddd-dddd-ddddddddddd2', '22222222-2222-2222-2222-222222222222', 1000.00, 1000.00, 'order-b');

insert into public.order_items (
  id, order_id, product_id, product_name, unit_price, quantity, subtotal
)
values
  (
    'ffffffff-ffff-ffff-ffff-fffffffffff1',
    'dddddddd-dddd-dddd-dddd-ddddddddddd1',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    'Producto activo', 1000.00, 2, 2000.00
  ),
  (
    'ffffffff-ffff-ffff-ffff-fffffffffff2',
    'dddddddd-dddd-dddd-dddd-ddddddddddd2',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    'Producto activo', 1000.00, 1, 1000.00
  );

insert into public.payments (
  id, order_id, provider_payment_id, amount, currency, idempotency_key
)
values
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee1',
    'dddddddd-dddd-dddd-dddd-ddddddddddd1',
    'mp-pay-a', 2000.00, 'COP', 'pay-a'
  ),
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2',
    'dddddddd-dddd-dddd-dddd-ddddddddddd2',
    'mp-pay-b', 1000.00, 'COP', 'pay-b'
  );

insert into public.webhook_events (provider, event_id, event_type, payload)
values ('mercadopago', 'evt-1', 'payment.updated', '{"id":"evt-1"}');

-- ---------------------------------------------------------------------------
-- Esquema y semillas
-- ---------------------------------------------------------------------------
select is(
  (select count(*) from public.roles where name in ('customer', 'admin')),
  2::bigint,
  'seed: existen los roles customer y admin'
);

select col_type_is(
  'public', 'products', 'price', 'numeric(12,2)',
  'products.price usa numeric(12,2)'
);

select col_not_null(
  'public', 'orders', 'idempotency_key',
  'orders.idempotency_key es obligatorio'
);

select is(
  (
    select count(*)
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname in (
        'profiles', 'roles', 'user_roles', 'categories', 'products',
        'inventory', 'carts', 'cart_items', 'orders', 'order_items',
        'payments', 'webhook_events'
      )
      and c.relrowsecurity
  ),
  12::bigint,
  'RLS habilitado en las 12 tablas expuestas'
);

select is(
  (
    select count(*)
    from pg_policies
    where schemaname = 'public' and tablename = 'webhook_events'
  ),
  0::bigint,
  'webhook_events no tiene políticas para clientes'
);

select is(
  (
    select p.prosecdef
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'is_admin'
  ),
  true,
  'is_admin es security definer'
);

-- ---------------------------------------------------------------------------
-- Restricciones de integridad
-- ---------------------------------------------------------------------------
select throws_ok(
  $$ update public.inventory set quantity_available = -1
     where product_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1' $$,
  '23514', null,
  'inventario rechaza cantidades negativas'
);

select throws_ok(
  $$ insert into public.orders (user_id, subtotal, total, idempotency_key)
     values ('11111111-1111-1111-1111-111111111111', 100, 100, 'order-a') $$,
  '23505', null,
  'pedido duplicado por idempotency_key es rechazado'
);

select throws_ok(
  $$ insert into public.orders (user_id, subtotal, total, idempotency_key)
     values ('11111111-1111-1111-1111-111111111111', 100, 50, 'order-total') $$,
  '23514', null,
  'orders.total no puede ser menor que subtotal'
);

select throws_ok(
  $$ insert into public.order_items (
       order_id, product_id, product_name, unit_price, quantity, subtotal
     ) values (
       'dddddddd-dddd-dddd-dddd-ddddddddddd1',
       'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
       'Producto', 100, 2, 100
     ) $$,
  '23514', null,
  'order_items.subtotal debe coincidir con unit_price * quantity'
);

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('cccccccc-cccc-cccc-cccc-ccccccccccc1',
             'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 0) $$,
  '23514', null,
  'cart_items rechaza cantidades no positivas'
);

select throws_ok(
  $$ insert into public.carts (user_id)
     values ('11111111-1111-1111-1111-111111111111') $$,
  '23505', null,
  'un usuario no puede tener dos carritos activos'
);

select throws_ok(
  $$ insert into public.payments (
       order_id, provider_payment_id, amount, currency, idempotency_key
     ) values (
       'dddddddd-dddd-dddd-dddd-ddddddddddd1', 'mp-pay-a', 100, 'COP', 'pay-new'
     ) $$,
  '23505', null,
  'no se duplica un pago externo'
);

select throws_ok(
  $$ insert into public.payments (
       order_id, amount, currency, idempotency_key
     ) values (
       'dddddddd-dddd-dddd-dddd-ddddddddddd1', 100, 'co', 'pay-currency'
     ) $$,
  '23514', null,
  'payments.currency exige formato ISO de tres letras'
);

select throws_ok(
  $$ insert into public.webhook_events (provider, event_id, payload)
     values ('mercadopago', 'evt-1', '{}') $$,
  '23505', null,
  'no se procesa dos veces el mismo evento de webhook'
);

-- ---------------------------------------------------------------------------
-- RLS: anónimo
-- ---------------------------------------------------------------------------
reset role;
set local request.jwt.claims = '{"role":"anon"}';
set local role anon;

select is(
  (select count(*) from public.products), 2::bigint,
  'anónimo solo ve productos activos'
);

select is(
  (select count(*) from public.categories), 1::bigint,
  'anónimo solo ve categorías activas'
);

select is(
  (select count(*) from public.inventory), 2::bigint,
  'anónimo solo ve inventario de productos activos'
);

select throws_ok(
  'select 1 from public.profiles', '42501', null,
  'anónimo no puede leer perfiles'
);

select throws_ok(
  'select 1 from public.orders', '42501', null,
  'anónimo no puede leer pedidos'
);

select throws_ok(
  'select 1 from public.webhook_events', '42501', null,
  'anónimo no puede leer webhook_events'
);

-- ---------------------------------------------------------------------------
-- RLS: cliente A
-- ---------------------------------------------------------------------------
reset role;
set local request.jwt.claims =
  '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';
set local role authenticated;

select is(
  (select count(*) from public.orders), 1::bigint,
  'cliente A solo ve sus pedidos'
);

select is(
  (select count(*) from public.order_items), 1::bigint,
  'cliente A solo ve sus elementos de pedido'
);

select is(
  (select count(*) from public.payments), 1::bigint,
  'cliente A solo ve sus pagos'
);

select is(
  (select count(*) from public.carts), 1::bigint,
  'cliente A solo ve sus carritos'
);

select is(
  (select count(*) from public.cart_items), 1::bigint,
  'cliente A solo ve sus elementos de carrito'
);

select is(
  (select count(*) from public.profiles), 1::bigint,
  'cliente A solo ve su perfil'
);

update public.inventory
set quantity_available = 0
where product_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1';

select is(
  (
    select quantity_available from public.inventory
    where product_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1'
  ),
  10,
  'cliente A no puede modificar el inventario'
);

select throws_ok(
  $$ insert into public.user_roles (user_id, role_id)
     select '11111111-1111-1111-1111-111111111111'::uuid, id
     from public.roles where name = 'admin' $$,
  '42501', null,
  'cliente A no puede asignarse el rol admin'
);

select throws_ok(
  $$ insert into public.orders (user_id, subtotal, total, idempotency_key)
     values ('11111111-1111-1111-1111-111111111111', 1, 1, 'order-client') $$,
  '42501', null,
  'cliente A no puede insertar pedidos directamente'
);

select throws_ok(
  $$ update public.orders set total = 0
     where id = 'dddddddd-dddd-dddd-dddd-ddddddddddd1' $$,
  '42501', null,
  'cliente A no puede modificar totales de pedidos'
);

select throws_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('cccccccc-cccc-cccc-cccc-ccccccccccc2',
             'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 1) $$,
  '42501', null,
  'cliente A no puede escribir en el carrito de otro usuario'
);

select lives_ok(
  $$ insert into public.cart_items (cart_id, product_id, quantity)
     values ('cccccccc-cccc-cccc-cccc-ccccccccccc1',
             'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', 1) $$,
  'cliente A puede agregar un producto a su propio carrito'
);

select is(
  (select count(*) from public.cart_items), 2::bigint,
  'cliente A ve sus dos elementos de carrito'
);

update public.profiles
set full_name = 'Cliente A actualizado'
where id = '11111111-1111-1111-1111-111111111111';

select is(
  (
    select full_name from public.profiles
    where id = '11111111-1111-1111-1111-111111111111'
  ),
  'Cliente A actualizado',
  'cliente A puede actualizar su propio perfil'
);

update public.profiles
set full_name = 'Hackeado'
where id = '22222222-2222-2222-2222-222222222222';

-- ---------------------------------------------------------------------------
-- RLS: administrador
-- ---------------------------------------------------------------------------
reset role;
select is(
  (
    select full_name from public.profiles
    where id = '22222222-2222-2222-2222-222222222222'
  ),
  'Cliente B',
  'cliente A no modificó el perfil de otro usuario'
);

set local request.jwt.claims =
  '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}';
set local role authenticated;

select is(
  (select count(*) from public.orders), 2::bigint,
  'admin ve todos los pedidos'
);

select is(
  (select count(*) from public.profiles), 3::bigint,
  'admin ve todos los perfiles'
);

select lives_ok(
  $$ update public.products set price = 1500.00
     where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1' $$,
  'admin puede actualizar productos'
);

select lives_ok(
  $$ insert into public.categories (name, slug)
     values ('Nueva categoría', 'nueva-categoria') $$,
  'admin puede crear categorías'
);

select lives_ok(
  $$ update public.inventory set quantity_available = 20
     where product_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1' $$,
  'admin puede actualizar inventario'
);

select throws_ok(
  $$ insert into public.user_roles (user_id, role_id)
     select '11111111-1111-1111-1111-111111111111'::uuid, id
     from public.roles where name = 'admin' $$,
  '42501', null,
  'ni siquiera el admin puede asignar roles desde el cliente'
);

select throws_ok(
  'select 1 from public.webhook_events', '42501', null,
  'el admin no accede a webhook_events desde el cliente'
);

select throws_ok(
  $$ update public.orders set total = 0
     where id = 'dddddddd-dddd-dddd-dddd-ddddddddddd1' $$,
  '42501', null,
  'el admin no modifica pedidos directamente'
);

select throws_ok(
  $$ delete from public.categories
     where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1' $$,
  '23503', null,
  'no se puede borrar una categoría con productos'
);

-- ---------------------------------------------------------------------------
-- Verificación final como propietario
-- ---------------------------------------------------------------------------
reset role;

select is(
  (
    select price from public.products
    where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1'
  ),
  1500.00,
  'el cambio de precio del admin persistió'
);

select is(
  (
    select quantity_available from public.inventory
    where product_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1'
  ),
  20,
  'el cambio de inventario del admin persistió'
);

select is(
  (select count(*) from public.categories where slug = 'nueva-categoria'),
  1::bigint,
  'la categoría creada por el admin persistió'
);

select * from finish();
rollback;
