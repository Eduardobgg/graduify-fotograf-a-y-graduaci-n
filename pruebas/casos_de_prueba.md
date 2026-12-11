# Casos de prueba · Graduify

**Proyecto:** Graduify, aplicación para negocios de fotografía y paquetes de graduación
**Materia:** Administración de Empresas de Software · Proyecto final
**Responsable de pruebas:** Sergio
**Fecha de elaboración:** 11 de diciembre de 2026

## Cómo llenar este documento

1. Ejecuta cada caso siguiendo sus **Pasos**, en el orden en que aparecen.
2. En **Resultado obtenido** escribe lo que realmente pasó, con tus palabras y sin cambiar el resultado esperado. Si tienes una captura, anota su nombre.
3. En **Estado** usa uno de estos valores:
   - **Pendiente:** todavía no se ha ejecutado.
   - **Pasó:** el resultado obtenido coincide con el esperado.
   - **Falló:** el resultado obtenido no coincide con el esperado.
   - **Bloqueado:** no se puede ejecutar porque el módulo todavía no está entregado.
4. En **Fecha** anota el día en que se ejecutó el caso.
5. Si un caso **falla**, abre un issue en GitHub (**Issues** → **New issue**) con:
   - **Título:** el problema en una línea, por ejemplo `[CP-05] Un vendedor puede abrir /usuarios`.
   - **Descripción:** el ID del caso, los pasos para reproducirlo, el resultado esperado, el resultado obtenido y una captura.
   - Pon el enlace del issue en la columna **Issue** de ese caso.
6. Cuando el error se corrija, vuelve a ejecutar el caso, actualiza el resultado y cierra el issue con un comentario que diga en qué commit se arregló.

Prueba siempre los dos caminos: el que debe funcionar y el que debe fallar. Lo importante es comprobar la regla de negocio, no solo que la pantalla abra.

> **Seguridad:** no escribas en este documento contraseñas, tokens, llaves ni el chat id de Telegram. Para las cuentas de prueba basta con decir "cuenta de administrador" o "cuenta de vendedor".

## Estado de los módulos

| Módulo | Se puede probar | Nota |
|---|---|---|
| Acceso (CP-01 a CP-08) | Sí | Login, registro y roles ya programados. |
| Escuelas y grupos | Pendiente de entrega | Depende de que Eduardo cree las tablas. |
| Cotizaciones | Pendiente de entrega | Depende de que Eduardo entregue el módulo. |
| Agenda | Pendiente de entrega | Depende de la tabla de sesiones. |
| Pagos | Pendiente de entrega | Depende de la tabla de pagos. |
| Inventario de togas | Pendiente de entrega | Depende de la tabla de togas. |
| Inicio y alertas | Pendiente de entrega | Depende de pagos y togas. |
| Recordatorios (n8n + Telegram) | En parte | La prueba de envío por Telegram (Fase 2) ya se puede hacer; el flujo completo (Fase 3) depende de las vistas `vista_pagos_pendientes` y `vista_sesiones_proximas`. |

Pantallas actuales de la aplicación: Inicio `/`, Agenda `/agenda`, Pedidos `/pedidos`, Togas `/togas`, Pagos `/pagos`, Usuarios `/usuarios`. Pantallas públicas: inicio de sesión `/auth` y registro `/registro`. Los módulos de Escuelas y grupos y de Cotizaciones todavía no tienen pantalla propia en el código; los pasos indican la sección donde se prueben cuando se entreguen.

---

## 1. Módulo de acceso (CP-01 a CP-08)

**Precondiciones generales:** la aplicación publicada o en ejecución, las tres cuentas de prueba creadas (una de administrador y dos de vendedor) y el navegador sin sesión iniciada, salvo que el caso diga otra cosa.

### CP-01 · Inicio de sesión correcto

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Inicio de sesión correcto |
| Requisito | Acceso al sistema con correo y contraseña |
| Precondiciones | Cuenta de prueba existente. Sin sesión iniciada. |
| Pasos | 1. Abrir la pantalla de inicio de sesión (`/auth`).<br>2. Escribir el correo y la contraseña válidos de una cuenta de prueba.<br>3. Dar clic en **Iniciar sesión**. |
| Resultado esperado | Entra al sistema y el menú muestra el nombre y el rol del usuario. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-02 · Contraseña incorrecta

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Contraseña incorrecta |
| Requisito | Rechazo de credenciales incorrectas |
| Precondiciones | Cuenta de prueba existente. Sin sesión iniciada. |
| Pasos | 1. Abrir `/auth`.<br>2. Escribir un correo válido y una contraseña equivocada.<br>3. Dar clic en **Iniciar sesión**. |
| Resultado esperado | Muestra un mensaje de error en español y no deja entrar. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-03 · Pantalla protegida

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Pantalla protegida sin sesión |
| Requisito | Las pantallas del sistema solo se ven con sesión iniciada |
| Precondiciones | Sin sesión iniciada (cerrar sesión antes o usar una ventana privada). |
| Pasos | 1. Escribir en la barra de direcciones la dirección de la pantalla de Inicio (`/`).<br>2. Repetir con `/agenda`, `/pagos`, `/togas`, `/pedidos` y `/usuarios`. |
| Resultado esperado | Redirige a la pantalla de inicio de sesión (`/auth`). |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-04 · Menú según el rol

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Menú según el rol |
| Requisito | La pantalla de Usuarios solo la ve el administrador |
| Precondiciones | Cuenta de vendedor. |
| Pasos | 1. Entrar con una cuenta de vendedor.<br>2. Revisar el menú (lateral en computadora, barra inferior en celular). |
| Resultado esperado | La opción Usuarios no aparece en el menú. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-05 · Acceso directo bloqueado

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Acceso directo a Usuarios bloqueado para vendedor |
| Requisito | La pantalla de Usuarios solo la ve el administrador |
| Precondiciones | Sesión iniciada con una cuenta de vendedor. |
| Pasos | 1. Entrar con una cuenta de vendedor.<br>2. Escribir a mano la dirección `/usuarios` en la barra de direcciones. |
| Resultado esperado | No muestra la pantalla de usuarios. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-06 · Cambio de rol

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Cambio de rol |
| Requisito | Solo el administrador cambia roles |
| Precondiciones | Sesión iniciada con la cuenta de administrador. Una cuenta de vendedor de prueba cuyo rol se pueda cambiar. |
| Pasos | 1. Entrar como administrador y abrir **Usuarios** (`/usuarios`).<br>2. En la fila de un usuario vendedor, cambiar el rol a **Administrador** y dar clic en el botón de guardar.<br>3. Cerrar sesión y entrar con la cuenta modificada.<br>4. Al terminar, volver a dejar la cuenta como **Vendedor** para no afectar otras pruebas. |
| Resultado esperado | El cambio se guarda y se refleja al volver a entrar con esa cuenta. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-07 · Registro de usuario

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Registro de usuario nuevo |
| Requisito | Toda cuenta nueva queda con el rol vendedor |
| Precondiciones | Sin sesión iniciada. Un correo de prueba que no esté registrado. |
| Pasos | 1. Abrir la pantalla de registro (`/registro`).<br>2. Escribir nombre, correo y contraseña de una cuenta nueva y dar clic en **Registrarme**.<br>3. Si la aplicación pide confirmar el correo, confirmarlo desde el enlace recibido e iniciar sesión.<br>4. Entrar como administrador, abrir **Usuarios** y buscar la cuenta nueva.<br>5. Opcional: revisar en Supabase que la cuenta aparezca en la tabla `perfiles`. |
| Resultado esperado | La cuenta se crea y aparece en la tabla `perfiles` con el rol vendedor. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-08 · Cerrar sesión

| Campo | Contenido |
|---|---|
| Módulo | Acceso |
| Qué se prueba | Cerrar sesión |
| Requisito | La sesión termina al cerrar sesión |
| Precondiciones | Sesión iniciada con cualquier cuenta. |
| Pasos | 1. Dar clic en **Cerrar sesión**.<br>2. Dar clic en el botón **Atrás** del navegador.<br>3. Intentar abrir de nuevo `/`. |
| Resultado esperado | Regresa a la pantalla de inicio de sesión y ya no permite volver atrás. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

---

## 2. Escuelas y grupos

> Módulo pendiente de entrega. Casos en estado **Bloqueado** hasta que Eduardo entregue el módulo y sus tablas.

### CP-09 · Registrar una escuela

| Campo | Contenido |
|---|---|
| Módulo | Escuelas y grupos |
| Qué se prueba | Registro de una escuela |
| Requisito | Que se pueda registrar una escuela |
| Precondiciones | Módulo entregado. Sesión iniciada. |
| Pasos | 1. Abrir la sección de escuelas.<br>2. Capturar los datos de una escuela ficticia de prueba.<br>3. Guardar. |
| Resultado esperado | La escuela se guarda y aparece en la lista de escuelas. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-10 · Registrar un grupo

| Campo | Contenido |
|---|---|
| Módulo | Escuelas y grupos |
| Qué se prueba | Registro de un grupo ligado a una escuela |
| Requisito | Que se pueda registrar un grupo |
| Precondiciones | Módulo entregado. Existe al menos una escuela de prueba (CP-09). |
| Pasos | 1. Abrir la sección de grupos.<br>2. Capturar los datos de un grupo ficticio y asignarle la escuela de prueba.<br>3. Guardar. |
| Resultado esperado | El grupo se guarda, aparece en la lista y queda ligado a su escuela. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-11 · Ficha del grupo

| Campo | Contenido |
|---|---|
| Módulo | Escuelas y grupos |
| Qué se prueba | Información que muestra la ficha de un grupo |
| Requisito | Que la ficha del grupo muestre sus pagos y su sesión |
| Precondiciones | Grupo de prueba con al menos un pago registrado y una sesión agendada. |
| Pasos | 1. Abrir la ficha del grupo de prueba.<br>2. Revisar la sección de pagos.<br>3. Revisar la sección de la sesión. |
| Resultado esperado | La ficha del grupo muestra sus pagos y su sesión. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

---

## 3. Cotizaciones

> Módulo pendiente de entrega.

### CP-12 · Cálculo del total según el número de alumnos

| Campo | Contenido |
|---|---|
| Módulo | Cotizaciones |
| Qué se prueba | Cálculo del total de la cotización |
| Requisito | Que el total se calcule bien según el número de alumnos |
| Precondiciones | Módulo entregado. Grupo de prueba. |
| Pasos | 1. Generar una cotización para un grupo con un número de alumnos conocido.<br>2. Anotar el total.<br>3. Cambiar el número de alumnos y volver a revisar el total.<br>4. Comprobar el cálculo a mano. |
| Resultado esperado | El total se calcula bien según el número de alumnos y cambia al cambiar ese número. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-13 · Servicios opcionales e incluidos

| Campo | Contenido |
|---|---|
| Módulo | Cotizaciones |
| Qué se prueba | Distinción entre servicios opcionales e incluidos |
| Requisito | Que los servicios opcionales se distingan de los incluidos |
| Precondiciones | Módulo entregado. Cotización de prueba. |
| Pasos | 1. Abrir una cotización.<br>2. Revisar cómo se muestran los servicios incluidos y los opcionales.<br>3. Agregar y quitar un servicio opcional y revisar el total. |
| Resultado esperado | Los servicios opcionales se distinguen claramente de los incluidos, y solo los opcionales elegidos se suman al total. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

---

## 4. Agenda

> Módulo pendiente de entrega (tabla de sesiones).

### CP-14 · Agendar una sesión sin conflicto

| Campo | Contenido |
|---|---|
| Módulo | Agenda (`/agenda`) |
| Qué se prueba | Agendar una sesión con un fotógrafo disponible |
| Requisito | RF-19 |
| Precondiciones | Módulo entregado. Fotógrafo sin sesión a la hora elegida. Grupo de prueba. |
| Pasos | 1. Abrir **Agenda**.<br>2. Agendar una sesión para un grupo con un fotógrafo, en una fecha y hora libres.<br>3. Guardar. |
| Resultado esperado | La sesión se guarda y aparece en la agenda. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-15 · Fotógrafo ocupado a la misma hora

| Campo | Contenido |
|---|---|
| Módulo | Agenda (`/agenda`) |
| Qué se prueba | Intento de agendar a un fotógrafo que ya tiene sesión a esa hora |
| Requisito | RF-19 |
| Precondiciones | Existe una sesión agendada para un fotógrafo con un grupo, a una fecha y hora conocidas. |
| Pasos | 1. Abrir **Agenda**.<br>2. Intentar agendar otro grupo con el mismo fotógrafo, en la misma fecha y hora.<br>3. Guardar. |
| Resultado esperado | No permite agendar la sesión y dice con qué grupo está ocupado el fotógrafo. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

---

## 5. Pagos

> Módulo pendiente de entrega (tabla de pagos).

### CP-16 · Recalcular el saldo al registrar un abono

| Campo | Contenido |
|---|---|
| Módulo | Pagos (`/pagos`) |
| Qué se prueba | Actualización del saldo |
| Requisito | RF-24 |
| Precondiciones | Módulo entregado. Grupo de prueba con saldo pendiente conocido. |
| Pasos | 1. Abrir **Pagos** y el grupo de prueba.<br>2. Anotar el saldo actual.<br>3. Registrar un abono.<br>4. Revisar el saldo. |
| Resultado esperado | El saldo se recalcula al registrar el abono (saldo anterior menos el abono). |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-17 · Confirmar la fecha de un grupo con anticipo

| Campo | Contenido |
|---|---|
| Módulo | Pagos (`/pagos`) |
| Qué se prueba | Confirmación de fecha cuando el grupo sí tiene anticipo |
| Requisito | RF-24 |
| Precondiciones | Grupo de prueba con anticipo registrado. |
| Pasos | 1. Abrir el grupo de prueba.<br>2. Intentar confirmar su fecha. |
| Resultado esperado | La fecha se confirma. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-18 · Confirmar la fecha de un grupo sin anticipo

| Campo | Contenido |
|---|---|
| Módulo | Pagos (`/pagos`) |
| Qué se prueba | Intento de confirmar la fecha de un grupo sin anticipo |
| Requisito | RF-24 |
| Precondiciones | Grupo de prueba sin anticipo. |
| Pasos | 1. Abrir el grupo de prueba.<br>2. Intentar confirmar su fecha. |
| Resultado esperado | No deja confirmar la fecha si el grupo no tiene anticipo. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

---

## 6. Inventario de togas

> Módulo pendiente de entrega (tabla de togas).

### CP-19 · Apartar togas disponibles

| Campo | Contenido |
|---|---|
| Módulo | Inventario de togas (`/togas`) |
| Qué se prueba | Apartar togas dentro de lo disponible |
| Requisito | RF-29 |
| Precondiciones | Módulo entregado. Existencias conocidas de una talla para una fecha. |
| Pasos | 1. Abrir **Togas**.<br>2. Apartar para un grupo una cantidad menor o igual a las disponibles de esa talla y fecha.<br>3. Guardar. |
| Resultado esperado | El apartado se guarda y las disponibles de esa talla y fecha disminuyen. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-20 · Apartar más togas de las disponibles

| Campo | Contenido |
|---|---|
| Módulo | Inventario de togas (`/togas`) |
| Qué se prueba | Intento de apartar más togas de las disponibles |
| Requisito | RF-29 |
| Precondiciones | Existencias conocidas de una talla para una fecha. |
| Pasos | 1. Abrir **Togas**.<br>2. Intentar apartar más togas de las disponibles para esa talla y fecha.<br>3. Guardar. |
| Resultado esperado | No deja apartar más togas de las disponibles para esa talla y fecha, y muestra cuántas faltan. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

---

## 7. Inicio y alertas

> Módulo pendiente de entrega (depende de pagos y togas).

### CP-21 · Alerta de grupo sin anticipo

| Campo | Contenido |
|---|---|
| Módulo | Inicio y alertas (`/`) |
| Qué se prueba | Alerta cuando hay un grupo sin anticipo |
| Requisito | Que las alertas aparezcan cuando hay un grupo sin anticipo |
| Precondiciones | Grupo de prueba sin anticipo. |
| Pasos | 1. Abrir **Inicio**.<br>2. Revisar las alertas. |
| Resultado esperado | Aparece una alerta del grupo sin anticipo. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-22 · Alerta de togas insuficientes

| Campo | Contenido |
|---|---|
| Módulo | Inicio y alertas (`/`) |
| Qué se prueba | Alerta cuando faltan togas |
| Requisito | Que las alertas aparezcan cuando hay togas insuficientes |
| Precondiciones | Grupo de prueba que necesita más togas de las disponibles en alguna talla. |
| Pasos | 1. Abrir **Inicio**.<br>2. Revisar las alertas. |
| Resultado esperado | Aparece una alerta de togas insuficientes. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-23 · La alerta desaparece al resolverla

| Campo | Contenido |
|---|---|
| Módulo | Inicio y alertas (`/`) |
| Qué se prueba | Las alertas se quitan al resolver el problema |
| Requisito | Que las alertas desaparezcan al resolverlo |
| Precondiciones | Existen las alertas de CP-21 y/o CP-22. |
| Pasos | 1. Registrar el anticipo del grupo sin anticipo.<br>2. Resolver la falta de togas (agregar existencias o ajustar el apartado).<br>3. Volver a abrir **Inicio**. |
| Resultado esperado | Las alertas desaparecen al resolver cada problema. |
| Resultado obtenido | Pendiente (módulo no entregado) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

---

## 8. Recordatorios (n8n + Telegram)

> RF-37, RF-38 y RF-39. CP-24 ya se puede ejecutar (Fase 2). Los demás dependen de las vistas `vista_pagos_pendientes` y `vista_sesiones_proximas` (Fase 3).

### CP-24 · Envío de prueba por Telegram

| Campo | Contenido |
|---|---|
| Módulo | Recordatorios |
| Qué se prueba | El bot de Telegram puede enviar mensajes desde n8n |
| Requisito | RF-39 (flujo programado) |
| Precondiciones | Bot de Telegram creado, `/start` enviado al bot, credencial `Telegram Graduify` creada en n8n y flujo de prueba (Schedule Trigger + Telegram) armado. |
| Pasos | 1. Abrir el workflow **Graduify - Recordatorios** en n8n.<br>2. Dar clic en **Execute workflow** / **Test workflow**.<br>3. Revisar Telegram. |
| Resultado esperado | Llega el mensaje "Prueba de Graduify. El bot de recordatorios ya está conectado." en segundos. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

### CP-25 · El recordatorio lista pagos pendientes y sesiones próximas

| Campo | Contenido |
|---|---|
| Módulo | Recordatorios |
| Qué se prueba | Contenido del mensaje con datos pendientes |
| Requisito | RF-37, RF-38 |
| Precondiciones | Flujo completo armado. Datos de prueba cargados por Eduardo: al menos un grupo sin anticipo y una sesión agendada para pasado mañana. |
| Pasos | 1. Ejecutar el flujo manualmente con **Test workflow**.<br>2. Revisar el mensaje en Telegram. |
| Resultado esperado | El mensaje "Recordatorio diario de Graduify" lista en "Pagos pendientes:" ese grupo con su saldo (`- {grupo}: debe ${saldo}`) y en "Sesiones de los próximos dos días:" esa sesión (`- {grupo} el {fecha} a las {hora} con {fotografo}`). |
| Resultado obtenido | Pendiente (depende de la Fase 3) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-26 · Recordatorio cuando no hay nada pendiente

| Campo | Contenido |
|---|---|
| Módulo | Recordatorios |
| Qué se prueba | Comportamiento del flujo sin datos pendientes |
| Requisito | Que funcione también cuando no hay nada pendiente |
| Precondiciones | Flujo completo armado. Sin grupos con saldo ni sesiones en los próximos dos días. |
| Pasos | 1. Ejecutar el flujo manualmente con **Test workflow**.<br>2. Revisar el mensaje en Telegram y la ejecución en n8n. |
| Resultado esperado | El mensaje dice "No hay pagos pendientes." y "No hay sesiones programadas."; no llega vacío ni da error. |
| Resultado obtenido | Pendiente (depende de la Fase 3) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-27 · Envío automático diario a las 9:00

| Campo | Contenido |
|---|---|
| Módulo | Recordatorios |
| Qué se prueba | Ejecución programada del flujo |
| Requisito | RF-39 |
| Precondiciones | Flujo completo probado. Workflow activado (interruptor **Active** / publicado). |
| Pasos | 1. Activar el workflow.<br>2. Esperar a las 9:00 AM del día siguiente (hora de America/Mexico_City).<br>3. Revisar Telegram y el historial de ejecuciones (**Executions**) en n8n. |
| Resultado esperado | El mensaje llega solo, todos los días a las 9:00 AM hora de America/Mexico_City, sin ejecutarlo a mano. |
| Resultado obtenido | Pendiente (depende de la Fase 3) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

### CP-28 · El archivo exportado no contiene credenciales

| Campo | Contenido |
|---|---|
| Módulo | Recordatorios |
| Qué se prueba | Seguridad del archivo `n8n/recordatorios.json` |
| Requisito | No incluir credenciales reales en el repositorio |
| Precondiciones | Flujo exportado desde n8n (**⋯** → **Download**). |
| Pasos | 1. Abrir el `.json` exportado con un editor de texto.<br>2. Buscar el token del bot de Telegram y la llave de servicio de Supabase.<br>3. Confirmar que solo aparezcan los nombres de las credenciales. |
| Resultado esperado | El archivo no contiene el token de Telegram ni la llave de Supabase, solo los nombres de las credenciales. |
| Resultado obtenido | Pendiente |
| Estado | Pendiente |
| Fecha | |
| Issue | |

---

## 9. Prueba final del recorrido completo

### CP-29 · Recorrido completo del sistema

| Campo | Contenido |
|---|---|
| Módulo | Todos |
| Qué se prueba | El sistema completo de principio a fin |
| Requisito | Recorrido del guion del video demostrativo |
| Precondiciones | Todos los módulos entregados y probados por separado. Datos ficticios de prueba. |
| Pasos | 1. Iniciar sesión como administrador y revisar el menú.<br>2. Cerrar sesión, entrar como vendedor y confirmar que no aparece Usuarios.<br>3. Revisar Inicio con sus indicadores y alertas.<br>4. Registrar un grupo y generar una cotización; cambiar el número de alumnos.<br>5. Registrar un anticipo y ver cómo se actualiza el saldo; intentar confirmar una fecha sin anticipo.<br>6. Agendar una sesión e intentar agendar al mismo fotógrafo a la misma hora.<br>7. Apartar togas e intentar apartar más de las disponibles.<br>8. Ejecutar el flujo de recordatorios y revisar el mensaje en Telegram.<br>9. Repetir al menos una parte desde el celular (RNF-01). |
| Resultado esperado | Cada paso se comporta como en su caso de prueba individual, y el sistema funciona igual en celular. |
| Resultado obtenido | Pendiente (depende de que se entreguen todos los módulos) |
| Estado | Bloqueado |
| Fecha | |
| Issue | |

---

## Resumen

| Módulo | Casos | Pasaron | Fallaron | Pendientes / bloqueados |
|---|---|---|---|---|
| Acceso | CP-01 a CP-08 | | | 8 |
| Escuelas y grupos | CP-09 a CP-11 | | | 3 |
| Cotizaciones | CP-12 a CP-13 | | | 2 |
| Agenda | CP-14 a CP-15 | | | 2 |
| Pagos | CP-16 a CP-18 | | | 3 |
| Inventario de togas | CP-19 a CP-20 | | | 2 |
| Inicio y alertas | CP-21 a CP-23 | | | 3 |
| Recordatorios | CP-24 a CP-28 | | | 5 |
| Recorrido completo | CP-29 | | | 1 |
| **Total** | **29** | | | **29** |

## Registro de issues

| Issue | Caso | Problema | Estado del issue | Commit de la corrección |
|---|---|---|---|---|
| | | | | |
