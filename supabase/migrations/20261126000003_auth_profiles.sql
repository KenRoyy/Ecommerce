-- Fase 3: creación automática de perfil y rol inicial.
-- El trigger se ejecuta con privilegios del propietario para poder escribir
-- en profiles y user_roles, pero solo asigna el rol customer.
-- La asignación de admin se realiza de forma manual y controlada.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer_role_id smallint;
  profile_full_name text;
  profile_phone text;
begin
  profile_full_name := nullif(btrim(new.raw_user_meta_data ->> 'full_name'), '');
  profile_phone := nullif(btrim(new.raw_user_meta_data ->> 'phone'), '');

  insert into public.profiles (id, full_name, phone)
  values (new.id, profile_full_name, profile_phone)
  on conflict (id) do nothing;

  select r.id
  into customer_role_id
  from public.roles r
  where r.name = 'customer';

  if customer_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, customer_role_id)
    on conflict (user_id, role_id) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
