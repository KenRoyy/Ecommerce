-- Pruebas del trigger de creación de perfil y rol inicial.

begin;

set local search_path = public, extensions;
create extension if not exists pgtap with schema extensions;

select no_plan();

insert into auth.users (
  instance_id, id, aud, role, email, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values (
  '00000000-0000-0000-0000-000000000000',
  '44444444-4444-4444-4444-444444444444',
  'authenticated', 'authenticated', 'trigger-user@test.local', now(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"  Laura Gómez  ","phone":"+573001234567","role":"admin"}',
  now(), now()
);

select is(
  (
    select full_name from public.profiles
    where id = '44444444-4444-4444-4444-444444444444'
  ),
  'Laura Gómez',
  'el trigger crea el perfil y normaliza el nombre'
);

select is(
  (
    select phone from public.profiles
    where id = '44444444-4444-4444-4444-444444444444'
  ),
  '+573001234567',
  'el trigger guarda el teléfono'
);

select is(
  (
    select count(*)
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = '44444444-4444-4444-4444-444444444444'
      and r.name = 'customer'
  ),
  1::bigint,
  'el trigger asigna el rol customer'
);

select is(
  (
    select count(*)
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = '44444444-4444-4444-4444-444444444444'
      and r.name = 'admin'
  ),
  0::bigint,
  'el metadata del registro no puede asignar admin'
);

select is(
  (
    select count(*) from public.profiles
    where id = '44444444-4444-4444-4444-444444444444'
  ),
  1::bigint,
  'el trigger crea un solo perfil'
);

set local request.jwt.claims =
  '{"sub":"44444444-4444-4444-4444-444444444444","role":"authenticated"}';
set local role authenticated;

select is(
  (select count(*) from public.user_roles),
  1::bigint,
  'el usuario solo ve su propio rol'
);

select throws_ok(
  $$ insert into public.user_roles (user_id, role_id)
     select '44444444-4444-4444-4444-444444444444'::uuid, id
     from public.roles where name = 'admin' $$,
  '42501', null,
  'el usuario no puede asignarse admin'
);

select is(
  (
    select full_name from public.profiles
    where id = '44444444-4444-4444-4444-444444444444'
  ),
  'Laura Gómez',
  'el usuario ve su propio perfil'
);

reset role;

insert into public.user_roles (user_id, role_id)
select '44444444-4444-4444-4444-444444444444'::uuid, id
from public.roles where name = 'admin'
on conflict (user_id, role_id) do nothing;

select is(
  (
    select count(*)
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = '44444444-4444-4444-4444-444444444444'
      and r.name = 'admin'
  ),
  1::bigint,
  'la asignación manual de admin funciona'
);

select * from finish();
rollback;
