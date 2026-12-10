-- Perfiles de usuario, roles y reglas de acceso

-- Roles del sistema
create type public.rol_usuario as enum ('administrador', 'vendedor');

-- Perfil de cada usuario (uno por cuenta de Supabase)
create table public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  rol public.rol_usuario not null default 'vendedor',
  creado_en timestamptz not null default now()
);

alter table public.perfiles enable row level security;

-- Indica si el usuario que hace la consulta es administrador
create or replace function public.es_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol = 'administrador'
  );
$$;

-- Reglas de acceso
create policy "Cada usuario ve su perfil"
  on public.perfiles for select
  using (auth.uid() = id);

create policy "El administrador ve todos los perfiles"
  on public.perfiles for select
  using (public.es_admin());

create policy "Solo el administrador cambia roles"
  on public.perfiles for update
  using (public.es_admin())
  with check (public.es_admin());

-- Crea el perfil automáticamente cuando se registra un usuario
create or replace function public.crear_perfil()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', new.email));
  return new;
end;
$$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();
