-- 002_operacion.sql
-- Proyecto Graduify - Estructura de la operación
-- Crea las tablas de escuelas, grupos, cotizaciones, pagos, sesiones y togas,
-- con sus reglas de negocio y sus políticas de acceso.
-- Requiere que ya exista 001_perfiles_y_roles.sql

--  CATÁLOGOS 

-- Escuelas o planteles atendidos
create table public.escuelas (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  contacto    text,
  telefono    text,
  creado_en   timestamptz not null default now()
);

-- Servicios que se pueden incluir en un paquete
create table public.servicios (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  precio      numeric(10,2) not null check (precio >= 0),
  por_alumno  boolean not null default true,   -- true = se cobra por alumno, false = por grupo
  opcional    boolean not null default false,  -- RF-14: distingue lo opcional de lo incluido
  activo      boolean not null default true
);

-- Personal que puede cubrir una sesión
create table public.fotografos (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  activo      boolean not null default true
);

-- Inventario de togas por talla y color
create table public.togas (
  id             uuid primary key default gen_random_uuid(),
  talla          text not null,
  color          text not null,
  cantidad_total integer not null check (cantidad_total >= 0),
  unique (talla, color)
);

--  OPERACIÓN 

-- Grupos de graduación de cada escuela
create table public.grupos (
  id            uuid primary key default gen_random_uuid(),
  escuela_id    uuid not null references public.escuelas(id) on delete cascade,
  nombre        text not null,
  num_alumnos   integer not null check (num_alumnos > 0),
  fecha_evento  date,
  estado        text not null default 'prospecto'
                check (estado in ('prospecto','cotizado','confirmado','entregado','cancelado')),
  creado_en     timestamptz not null default now()
);

-- Cotizaciones por grupo
create table public.cotizaciones (
  id         uuid primary key default gen_random_uuid(),
  grupo_id   uuid not null references public.grupos(id) on delete cascade,
  total      numeric(10,2) not null default 0 check (total >= 0),
  estado     text not null default 'enviada'
             check (estado in ('enviada','aceptada','rechazada')),
  creada_en  timestamptz not null default now()
);

-- Detalle de servicios de cada cotización
create table public.servicios_cotizados (
  id             uuid primary key default gen_random_uuid(),
  cotizacion_id  uuid not null references public.cotizaciones(id) on delete cascade,
  servicio_id    uuid not null references public.servicios(id),
  cantidad        integer not null check (cantidad > 0),
  precio_unitario numeric(10,2) not null check (precio_unitario >= 0),
  subtotal        numeric(10,2) generated always as (cantidad * precio_unitario) stored
);

-- Anticipos y abonos de cada grupo
create table public.pagos (
  id        uuid primary key default gen_random_uuid(),
  grupo_id  uuid not null references public.grupos(id) on delete cascade,
  perfil_id uuid references public.perfiles(id) default auth.uid(),  -- usuario que registró el pago
  monto     numeric(10,2) not null check (monto > 0),
  fecha     date not null default current_date,
  tipo      text not null default 'abono' check (tipo in ('anticipo','abono','liquidacion')),
  nota      text,
  creado_en timestamptz not null default now()
);

-- Sesiones agendadas
create table public.sesiones (
  id            uuid primary key default gen_random_uuid(),
  grupo_id      uuid not null references public.grupos(id) on delete cascade,
  fotografo_id  uuid not null references public.fotografos(id),
  perfil_id     uuid references public.perfiles(id) default auth.uid(),  -- usuario que registró la sesión
  fecha         date not null,
  hora          time not null,
  estado        text not null default 'programada'
                check (estado in ('programada','confirmada','realizada','cancelada')),
  creada_en     timestamptz not null default now()
);

-- RF-19: un fotógrafo no puede tener dos sesiones activas a la misma fecha y hora
create unique index sesiones_sin_cruce
  on public.sesiones (fotografo_id, fecha, hora)
  where estado <> 'cancelada';

-- Togas apartadas para un grupo en una fecha
create table public.apartados_togas (
  id        uuid primary key default gen_random_uuid(),
  toga_id   uuid not null references public.togas(id) on delete cascade,
  grupo_id  uuid not null references public.grupos(id) on delete cascade,
  fecha     date not null,
  cantidad  integer not null check (cantidad > 0),
  creado_en timestamptz not null default now()
);

create index apartados_togas_por_fecha on public.apartados_togas (toga_id, fecha);
create index sesiones_por_fecha on public.sesiones (fecha);
create index pagos_por_grupo on public.pagos (grupo_id);

--  REGLAS DE NEGOCIO 

-- Saldo pendiente de un grupo: total de su cotización aceptada menos lo pagado
create or replace function public.saldo_grupo(p_grupo_id uuid)
returns numeric
language sql stable security definer set search_path = public
as $$
  select coalesce(
           (select max(total) from public.cotizaciones
             where grupo_id = p_grupo_id and estado = 'aceptada'), 0)
       - coalesce(
           (select sum(monto) from public.pagos where grupo_id = p_grupo_id), 0);
$$;

-- RF-29: no se pueden apartar más togas de las disponibles en esa talla y fecha
create or replace function public.validar_disponibilidad_togas()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_total      integer;
  v_apartadas  integer;
  v_talla      text;
begin
  select cantidad_total, talla into v_total, v_talla
    from public.togas where id = new.toga_id;

  select coalesce(sum(cantidad), 0) into v_apartadas
    from public.apartados_togas
   where toga_id = new.toga_id
     and fecha   = new.fecha
     and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

  if v_apartadas + new.cantidad > v_total then
    raise exception
      'No hay togas suficientes de la talla % para el %. Disponibles: %, solicitadas: %.',
      v_talla, to_char(new.fecha, 'DD/MM/YYYY'), v_total - v_apartadas, new.cantidad;
  end if;

  return new;
end;
$$;

create trigger trg_validar_togas
  before insert or update on public.apartados_togas
  for each row execute function public.validar_disponibilidad_togas();

-- RF-24: una sesión no se puede confirmar si el grupo no tiene anticipo registrado
create or replace function public.validar_anticipo_sesion()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_pagos numeric;
begin
  if new.estado = 'confirmada' then
    select coalesce(sum(monto), 0) into v_pagos
      from public.pagos where grupo_id = new.grupo_id;

    if v_pagos <= 0 then
      raise exception
        'No se puede confirmar la fecha: el grupo no tiene anticipo registrado.';
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_validar_anticipo
  before insert or update on public.sesiones
  for each row execute function public.validar_anticipo_sesion();

--  VISTAS PARA LOS RECORDATORIOS 

-- Grupos con saldo pendiente (la consulta n8n la usa para el RF-37)
create or replace view public.vista_pagos_pendientes as
select g.id                        as grupo_id,
       e.nombre || ' - ' || g.nombre as grupo,
       e.contacto                  as contacto,
       e.telefono                  as telefono,
       public.saldo_grupo(g.id)    as saldo
  from public.grupos g
  join public.escuelas e on e.id = g.escuela_id
 where public.saldo_grupo(g.id) > 0;

-- Sesiones de los próximos dos días (RF-38)
create or replace view public.vista_sesiones_proximas as
select s.id                          as sesion_id,
       e.nombre || ' - ' || g.nombre as grupo,
       s.fecha                       as fecha,
       to_char(s.hora, 'HH24:MI')    as hora,
       f.nombre                      as fotografo,
       e.contacto                    as contacto
  from public.sesiones s
  join public.grupos   g on g.id = s.grupo_id
  join public.escuelas e on e.id = g.escuela_id
  join public.fotografos f on f.id = s.fotografo_id
 where s.estado in ('programada','confirmada')
   and s.fecha between current_date and current_date + interval '2 days';

--  SEGURIDAD (RLS) 

alter table public.escuelas            enable row level security;
alter table public.servicios           enable row level security;
alter table public.fotografos          enable row level security;
alter table public.togas               enable row level security;
alter table public.grupos              enable row level security;
alter table public.cotizaciones        enable row level security;
alter table public.servicios_cotizados enable row level security;
alter table public.pagos               enable row level security;
alter table public.sesiones            enable row level security;
alter table public.apartados_togas     enable row level security;

-- Datos de operación: cualquier usuario con sesión iniciada los consulta y los edita
do $$
declare t text;
begin
  foreach t in array array['escuelas','grupos','cotizaciones','servicios_cotizados',
                           'pagos','sesiones','apartados_togas','fotografos','togas']
  loop
    execute format(
      'create policy "Usuarios autenticados consultan %1$s" on public.%1$I
         for select to authenticated using (true);', t);
    execute format(
      'create policy "Usuarios autenticados registran %1$s" on public.%1$I
         for insert to authenticated with check (true);', t);
    execute format(
      'create policy "Usuarios autenticados actualizan %1$s" on public.%1$I
         for update to authenticated using (true) with check (true);', t);
    execute format(
      'create policy "Usuarios autenticados eliminan %1$s" on public.%1$I
         for delete to authenticated using (true);', t);
  end loop;
end $$;

-- Catálogo de precios: todos consultan, solo el administrador modifica (RF-05, RF-06).
-- Coincide con el diagrama de casos de uso: "Configurar catálogo de servicios" es exclusivo
-- del administrador, mientras que registrar fotógrafos y togas lo hace también el vendedor.
do $$
declare t text;
begin
  foreach t in array array['servicios']
  loop
    execute format(
      'create policy "Usuarios autenticados consultan %1$s" on public.%1$I
         for select to authenticated using (true);', t);
    execute format(
      'create policy "Solo el administrador registra %1$s" on public.%1$I
         for insert to authenticated with check (public.es_admin());', t);
    execute format(
      'create policy "Solo el administrador actualiza %1$s" on public.%1$I
         for update to authenticated using (public.es_admin()) with check (public.es_admin());', t);
    execute format(
      'create policy "Solo el administrador elimina %1$s" on public.%1$I
         for delete to authenticated using (public.es_admin());', t);
  end loop;
end $$;
