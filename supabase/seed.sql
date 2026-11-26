-- Semillas de desarrollo.
-- Solo datos estructurales: los roles del sistema.
-- No se incluyen productos ni usuarios ficticios.

insert into public.roles (name, description)
values
  ('customer', 'Cliente de la tienda'),
  ('admin', 'Administrador de la tienda')
on conflict (name) do nothing;
