-- 003_seguridad_vistas.sql
-- Proyecto Graduify - Protección de las vistas de recordatorios
--
-- Por defecto una vista se ejecuta con los permisos de quien la creó, lo que
-- haría que ignore las reglas de seguridad por fila (RLS) de sus tablas.
-- Este script corrige eso en dos pasos:
--   1. security_invoker = true: la vista respeta el RLS del usuario que consulta.
--   2. Se retira el acceso a usuarios anónimos. Solo pueden consultarlas los
--      usuarios con sesión iniciada y el proceso de recordatorios (service_role).

alter view public.vista_pagos_pendientes  set (security_invoker = true);
alter view public.vista_sesiones_proximas set (security_invoker = true);

revoke all on public.vista_pagos_pendientes  from anon;
revoke all on public.vista_sesiones_proximas from anon;

grant select on public.vista_pagos_pendientes  to authenticated, service_role;
grant select on public.vista_sesiones_proximas to authenticated, service_role;
