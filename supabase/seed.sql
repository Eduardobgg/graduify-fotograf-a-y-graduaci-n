-- seed.sql
-- Proyecto Graduify - Datos de prueba
-- Todos los datos son ficticios
-- Ejecutar DESPUÉS de 001_perfiles_y_roles.sql y 002_operacion.sql

-- Catálogo de servicios
insert into public.servicios (id, nombre, precio, por_alumno, opcional) values
  ('a0000001-0000-4000-8000-000000000001','Renta de toga y birrete',      180.00, true,  false),
  ('a0000001-0000-4000-8000-000000000002','Sesión de fotos individual',   250.00, true,  false),
  ('a0000001-0000-4000-8000-000000000003','Foto de grupo impresa',         90.00, true,  false),
  ('a0000001-0000-4000-8000-000000000004','Cuadro con orla',              350.00, true,  true),
  ('a0000001-0000-4000-8000-000000000005','Cobertura de misa y ceremonia',3500.00, false, true);

-- Fotógrafos
insert into public.fotografos (id, nombre) values
  ('b0000001-0000-4000-8000-000000000001','Ana Reyes'),
  ('b0000001-0000-4000-8000-000000000002','Luis Mena'),
  ('b0000001-0000-4000-8000-000000000003','Carla Tovar');

-- Inventario de togas
insert into public.togas (id, talla, color, cantidad_total) values
  ('c0000001-0000-4000-8000-000000000001','S','Azul',  40),
  ('c0000001-0000-4000-8000-000000000002','M','Azul', 120),
  ('c0000001-0000-4000-8000-000000000003','L','Azul', 110),
  ('c0000001-0000-4000-8000-000000000004','XL','Azul', 50),
  ('c0000001-0000-4000-8000-000000000005','M','Guinda',60),
  ('c0000001-0000-4000-8000-000000000006','L','Guinda',55);

-- Escuelas
insert into public.escuelas (id, nombre, contacto, telefono) values
  ('d0000001-0000-4000-8000-000000000001','Colegio Los Cedros',      'Comité de 6° grado','5500000001'),
  ('d0000001-0000-4000-8000-000000000002','Instituto Arboleda',      'Prof. encargada',   '5500000002'),
  ('d0000001-0000-4000-8000-000000000003','Liceo Monteverde',        'Comité de alumnos', '5500000003'),
  ('d0000001-0000-4000-8000-000000000004','Centro Escolar Alameda',  'Dirección',         '5500000004');

-- Grupos
insert into public.grupos (id, escuela_id, nombre, num_alumnos, fecha_evento, estado) values
  ('e0000001-0000-4000-8000-000000000001','d0000001-0000-4000-8000-000000000001','6° A',          42, current_date + 7,  'confirmado'),
  ('e0000001-0000-4000-8000-000000000002','d0000001-0000-4000-8000-000000000001','6° B',          40, current_date + 7,  'confirmado'),
  ('e0000001-0000-4000-8000-000000000003','d0000001-0000-4000-8000-000000000002','3° B',          35, current_date + 2,  'confirmado'),
  ('e0000001-0000-4000-8000-000000000004','d0000001-0000-4000-8000-000000000003','Psicología',   120, current_date + 10, 'cotizado'),
  ('e0000001-0000-4000-8000-000000000005','d0000001-0000-4000-8000-000000000004','6° C',          38, current_date + 1,  'confirmado'),
  ('e0000001-0000-4000-8000-000000000006','d0000001-0000-4000-8000-000000000003','Derecho',       95, current_date + 20, 'prospecto');

-- Cotizaciones aceptadas
insert into public.cotizaciones (id, grupo_id, total, estado) values
  ('f0000001-0000-4000-8000-000000000001','e0000001-0000-4000-8000-000000000001', 21840.00,'aceptada'),
  ('f0000001-0000-4000-8000-000000000002','e0000001-0000-4000-8000-000000000002', 20800.00,'aceptada'),
  ('f0000001-0000-4000-8000-000000000003','e0000001-0000-4000-8000-000000000003', 18200.00,'aceptada'),
  ('f0000001-0000-4000-8000-000000000004','e0000001-0000-4000-8000-000000000004', 62400.00,'enviada'),
  ('f0000001-0000-4000-8000-000000000005','e0000001-0000-4000-8000-000000000005', 19760.00,'aceptada');

-- Detalle de la cotización del grupo 6° A (42 alumnos)
insert into public.servicios_cotizados (cotizacion_id, servicio_id, cantidad, precio_unitario) values
  ('f0000001-0000-4000-8000-000000000001','a0000001-0000-4000-8000-000000000001', 42, 180.00),
  ('f0000001-0000-4000-8000-000000000001','a0000001-0000-4000-8000-000000000002', 42, 250.00),
  ('f0000001-0000-4000-8000-000000000001','a0000001-0000-4000-8000-000000000003', 42,  90.00);

-- Pagos registrados
-- 6° A liquidado, 6° B con anticipo, 3° B con anticipo, 6° C liquidado.
-- El grupo de Psicología se deja SIN pago a propósito, para que se vea la alerta.
insert into public.pagos (grupo_id, monto, fecha, tipo) values
  ('e0000001-0000-4000-8000-000000000001', 10920.00, current_date - 20, 'anticipo'),
  ('e0000001-0000-4000-8000-000000000001', 10920.00, current_date -  3, 'liquidacion'),
  ('e0000001-0000-4000-8000-000000000002', 10400.00, current_date - 15, 'anticipo'),
  ('e0000001-0000-4000-8000-000000000003',  5460.00, current_date - 10, 'anticipo'),
  ('e0000001-0000-4000-8000-000000000005', 19760.00, current_date - 25, 'liquidacion');

-- Sesiones agendadas
insert into public.sesiones (grupo_id, fotografo_id, fecha, hora, estado) values
  ('e0000001-0000-4000-8000-000000000005','b0000001-0000-4000-8000-000000000002', current_date + 1, '10:00','confirmada'),
  ('e0000001-0000-4000-8000-000000000003','b0000001-0000-4000-8000-000000000001', current_date + 2, '09:00','confirmada'),
  ('e0000001-0000-4000-8000-000000000001','b0000001-0000-4000-8000-000000000001', current_date + 7, '11:00','confirmada'),
  ('e0000001-0000-4000-8000-000000000002','b0000001-0000-4000-8000-000000000003', current_date + 7, '13:00','confirmada');

-- Togas apartadas
insert into public.apartados_togas (toga_id, grupo_id, fecha, cantidad) values
  ('c0000001-0000-4000-8000-000000000002','e0000001-0000-4000-8000-000000000005', current_date + 1, 20),
  ('c0000001-0000-4000-8000-000000000003','e0000001-0000-4000-8000-000000000005', current_date + 1, 14),
  ('c0000001-0000-4000-8000-000000000002','e0000001-0000-4000-8000-000000000001', current_date + 7, 95),
  ('c0000001-0000-4000-8000-000000000003','e0000001-0000-4000-8000-000000000001', current_date + 7, 70),
  ('c0000001-0000-4000-8000-000000000001','e0000001-0000-4000-8000-000000000002', current_date + 7, 10);
