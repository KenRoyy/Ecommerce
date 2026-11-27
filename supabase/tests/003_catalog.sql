-- Pruebas de catálogo y visibilidad de productos (Fase 4).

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
    'authenticated', 'authenticated', 'catalog-customer@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Cliente Catálogo","phone":"+573001112233"}', now(), now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '99999999-9999-9999-9999-999999999999',
    'authenticated', 'authenticated', 'catalog-admin@test.local', now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Administrador Catálogo","phone":"+573004445566"}', now(), now()
  );

insert into public.user_roles (user_id, role_id)
select '99999999-9999-9999-9999-999999999999'::uuid, id
from public.roles where name = 'admin'
on conflict (user_id, role_id) do nothing;

insert into public.categories (id, name, slug, is_active)
values (
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'Categoría Catálogo', 'categoria-catalogo', true
);

insert into public.products (id, category_id, name, slug, price, is_active)
values
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Producto Catálogo Activo', 'producto-catalogo-activo', 1000.00, true
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    'Producto Catálogo Inactivo', 'producto-catalogo-inactivo', 2000.00, false
  );

insert into public.inventory (product_id, quantity_available)
values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 10),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', 5);

select is(
  (select count(*) from public.products), 2::bigint,
  'admin puede listar productos activos e inactivos'
);

select is(
  (select count(*) from public.categories), 1::bigint,
  'admin puede listar categorías activas'
);

select is(
  (
    select quantity_available from public.inventory
    where product_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1'
  ),
  10,
  'admin puede ver el inventario del catálogo'
);

reset role;

set local request.jwt.claims = '{"role":"anon"}';
set local role anon;

select is(
  (select count(*) from public.products), 1::bigint,
  'anónimo solo ve productos activos en el catálogo'
);

select is(
  (select count(*) from public.categories), 1::bigint,
  'anónimo solo ve categorías activas'
);

select is(
  (select count(*) from public.inventory), 1::bigint,
  'anónimo solo ve inventario de productos activos'
);

select throws_ok(
  $$ insert into public.products (category_id, name, slug, price, is_active)
     values ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Producto Anonimo', 'producto-anonimo', 100, true) $$,
  '42501', null,
  'anónimo no puede administrar el catálogo'
);

reset role;

set local request.jwt.claims =
  '{"sub":"88888888-8888-8888-8888-888888888888","role":"authenticated"}';
set local role authenticated;

select is(
  (select count(*) from public.products), 1::bigint,
  'cliente solo ve productos activos'
);

select is(public.is_admin(), false, 'is_admin es false para el cliente');

select throws_ok(
  $$ insert into public.products (category_id, name, slug, price, is_active)
     values ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Producto Cliente', 'producto-cliente', 100, true) $$,
  '42501', null,
  'cliente no puede administrar el catálogo'
);

update public.products set price = 200
   where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1'::uuid;

select is(
  (select price from public.products where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1'::uuid),
  1000.00,
  'cliente no puede modificar el catálogo'
);

delete from public.products where id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1'::uuid;

select is(
  (select count(*) from public.products),
  1::bigint,
  'cliente no puede eliminar del catálogo'
);

select * from finish();
rollback;
