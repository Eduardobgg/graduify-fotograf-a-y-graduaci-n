# Graduify

Sistema web para negocios de fotografía y paquetes de graduación. Concentra en un solo lugar las escuelas y sus grupos, el catálogo de servicios, las cotizaciones, los pagos y saldos, la agenda de sesiones de fotografía y el inventario de togas.

Proyecto final de la asignatura **Administración de Empresas de Software**.

---
## Equipo

El proyecto arrancó con tres integrantes. Sergio se incorporó en la última etapa y tomó un bloque de trabajo que podía avanzar en paralelo.

| Integrante | Responsabilidad |
| --- | --- |
| **Eduardo Biali Garcia Gomez** | Responsable técnico. Diseño e implementación de la base de datos con sus reglas de negocio, desarrollo de los módulos de la aplicación, integración con Supabase y administración del repositorio. Cinco entrevistas del estudio. |
| **Mauricio Flores Muñoz** | Analista de investigación y documentador. Diseño del cuestionario, análisis de resultados, gráficas, expediente del estudio de mercado y documento del proyecto. Cinco entrevistas del estudio. |
| **Joshua Hurtado Aponte** | Analista y modelador. Documento de requerimientos con su trazabilidad y clasificación por etapas, los cinco diagramas UML, arquitectura lógica, verificación de coherencia entre modelo, base de datos y código, y pruebas de interfaz. Cinco entrevistas del estudio. |
| **Sergio Abelardo Bello Valenzo** | Automatización, pruebas y entrega. Flujo de recordatorios, manejo seguro de credenciales, plan y ejecución de pruebas, revisión de seguridad del repositorio y video demostrativo. Cinco entrevistas del estudio. |
---

## Índice

1. [Objetivo](#objetivo)
2. [Funcionalidades](#funcionalidades)
3. [Evidencias de funcionamiento](#evidencias-de-funcionamiento)
4. [Tecnologías y herramientas](#tecnologías-y-herramientas)
5. [Requisitos previos](#requisitos-previos)
6. [Instalación y ejecución](#instalación-y-ejecución)
7. [Variables de entorno](#variables-de-entorno)
8. [Configuración de la base de datos](#configuración-de-la-base-de-datos)
9. [Servicios externos](#servicios-externos)
10. [Estructura del proyecto](#estructura-del-proyecto)
11. [Pruebas](#pruebas)
12. [Decisiones de seguridad](#decisiones-de-seguridad)
13. [Equipo](#equipo)

---

## Objetivo

Permitir que un negocio de fotografía y paquetes de graduación administre toda su operación desde un solo sistema, de manera que las reglas que hoy se rompen por descuido humano queden protegidas por la base de datos y no por la vigilancia de las personas.

El estudio de mercado se hizo con 20 entrevistas a negocios del giro. Los tres problemas que más se repitieron fueron la información dispersa entre WhatsApp, Excel y libretas (13 de 20), los cruces de fechas en la agenda (10 de 20) y el descontrol de los pagos y anticipos (8 de 20). Los tres están resueltos con reglas que viven en el motor de base de datos, de modo que ninguna ruta de acceso las puede saltar.

## Funcionalidades

| Módulo | Qué hace |
| --- | --- |
| **Acceso y usuarios** | Inicio de sesión, registro y cierre de sesión. Dos roles, administrador y vendedor, con pantallas reservadas al primero. |
| **Escuelas y grupos** | Alta de escuelas y de sus grupos de graduación, con búsqueda, estado comercial y ficha por grupo. |
| **Servicios** | Catálogo con precio y forma de cobro, por alumno o por grupo, y carácter de incluido u opcional. Solo administrador. |
| **Cotizaciones** | Generación de cotizaciones por grupo, con el total calculado según el número de alumnos y los servicios elegidos. Estados de enviada, aceptada y rechazada. |
| **Pagos y saldos** | Registro de anticipos, abonos y liquidaciones. Saldo calculado como la cotización aceptada menos lo pagado, con avance de cobranza. |
| **Agenda** | Sesiones por día con grupo, hora y fotógrafo asignado, con cuatro estados. |
| **Togas** | Inventario por talla y color, con apartados por grupo y fecha, y disponibilidad por día. |
| **Inicio** | Indicadores de cobranza, sesiones próximas y alerta de grupos con saldo sin ningún anticipo. |
| **Recordatorios** | Proceso programado que avisa cada mañana de los pagos pendientes y de las sesiones próximas. |

### Reglas de negocio que impone la base de datos

| Regla | Cómo está implementada |
| --- | --- |
| Un fotógrafo no puede tener dos sesiones activas el mismo día a la misma hora | Índice único parcial `sesiones_sin_cruce`, que excluye las canceladas |
| No se puede confirmar una sesión si el grupo no tiene anticipo registrado | Trigger `trg_validar_anticipo` |
| No se pueden apartar más togas de las disponibles de esa talla en esa fecha | Trigger `trg_validar_togas`, que informa cuántas quedan y cuántas se pidieron |
| El saldo de un grupo es su cotización aceptada menos lo pagado | Función `saldo_grupo()` |
| El subtotal de un servicio cotizado no se captura a mano | Columna generada `subtotal` |

La aplicación no recalcula ninguna de estas reglas por su cuenta: consulta la función y muestra tal cual el mensaje que devuelve la base de datos.

## Evidencias de funcionamiento

**Aplicación publicada:** <https://toga-graduation-studio.lovable.app/>

**Video demostrativo:** [Ver en Google Drive](https://drive.google.com/file/d/1P2zgFOH9H7aBWNjT5sPjZRCxmv8d3-d3/view?usp=sharing)

Las capturas de pantalla están en la carpeta [`docs/capturas`](docs/capturas).

| Pantalla | Captura |
| --- | --- |
| Inicio | ![Inicio](docs/capturas/inicio.png) |
| Grupos | ![Grupos](docs/capturas/grupos.png) |
| Ficha de grupo con cotización y pagos | ![Ficha de grupo](docs/capturas/ficha-grupo.png) |
| Agenda | ![Agenda](docs/capturas/agenda.png) |
| Togas | ![Togas](docs/capturas/togas.png) |
| Pagos | ![Pagos](docs/capturas/pagos.png) |
| Servicios | ![Servicios](docs/capturas/servicios.png) |
| Regla de negocio rechazando una operación | ![Validación](docs/capturas/validacion.png) |

## Tecnologías y herramientas

| Capa | Herramienta |
| --- | --- |
| Interfaz | React 19, TypeScript, TanStack Start, TanStack Router, TanStack Query |
| Estilos | Tailwind CSS 4 |
| Datos y acceso | Supabase: PostgreSQL 16, Auth y Row Level Security |
| Validación | Zod |
| Pruebas | Vitest |
| Automatización | n8n con la API de Telegram |
| Control de versiones | GitHub, sincronizado con la plataforma de desarrollo |
| Seguimiento | Trello |
| Modelado | draw.io |

## Requisitos previos

- **Node.js 20 o superior** y npm. Comprobar con `node -v`.
- Una cuenta de **Supabase** con un proyecto creado, que es gratuita.
- **Git** para clonar el repositorio.
- Opcional, solo para los recordatorios automáticos: una cuenta de **n8n** y un bot de **Telegram**.

## Instalación y ejecución

```sh
# 1. Clonar el repositorio
git clone https://github.com/Eduardobgg/graduify-fotograf-a-y-graduaci-n.git
cd graduify-fotograf-a-y-graduaci-n

# 2. Instalar las dependencias
npm install

# 3. Crear el archivo de variables de entorno
cp .env.example .env
#    y llenarlo con los valores del proyecto de Supabase

# 4. Levantar el servidor de desarrollo
npm run dev
```

La aplicación queda disponible en la dirección que imprime la consola, normalmente `http://localhost:5173`.

Antes de entrar hay que **preparar la base de datos**, que se explica más abajo, porque sin las tablas la aplicación no puede iniciar sesión ni mostrar datos.

### Comandos disponibles

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Levanta el servidor de desarrollo |
| `npm run build` | Compila la versión de producción |
| `npm run preview` | Sirve localmente la versión compilada |
| `npm test` | Ejecuta las pruebas automatizadas |
| `npm run lint` | Revisa el estilo del código |
| `npm run format` | Da formato a los archivos del proyecto |

## Variables de entorno

El archivo [`.env.example`](.env.example) documenta las variables necesarias y **se entrega vacío**. Hay que copiarlo como `.env` y llenarlo con los valores propios.

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
```

Las dos primeras las usa la interfaz en el navegador, las dos últimas las funciones que corren en el servidor. Los cuatro valores se obtienen en Supabase, en **Project Settings → API Keys**, y son los mismos repetidos: la URL del proyecto y la llave publicable.

El archivo `.env` está declarado en `.gitignore` y **nunca debe subirse al repositorio**.

## Configuración de la base de datos

Los scripts están en [`supabase/migrations`](supabase/migrations) y se ejecutan **en orden** desde el editor SQL de Supabase. Basta con abrir cada archivo, pegar su contenido y ejecutarlo.

| Orden | Archivo | Qué crea |
| --- | --- | --- |
| 1 | `001_perfiles_y_roles.sql` | Tabla `perfiles`, enum de roles, función `es_admin()` y el trigger que crea el perfil al registrarse un usuario |
| 2 | `002_operacion.sql` | Las diez tablas de operación, las reglas de negocio en forma de triggers, funciones e índices, las dos vistas de recordatorios y las políticas de acceso por fila |
| 3 | `003_seguridad_vistas.sql` | Configura las vistas con `security_invoker` y les retira el acceso anónimo |

### Datos de prueba

Después de las tres migraciones se puede cargar [`supabase/seed.sql`](supabase/seed.sql), que inserta datos ficticios para poder recorrer el sistema sin capturar nada: 5 servicios, 3 fotógrafos, 6 tallas de togas, 4 escuelas, 6 grupos, cotizaciones, pagos, sesiones y apartados.

Los datos están armados para que se puedan demostrar las reglas de negocio. Por ejemplo, hay un grupo con cotización aceptada y sin ningún pago, que sirve para comprobar que el sistema impide confirmar su fecha de sesión.

### Primer usuario administrador

Al registrarse, todo usuario nuevo recibe el rol de **vendedor**. Para tener un administrador hay que cambiar el rol del primer usuario directamente en Supabase, en la tabla `perfiles`, columna `rol`, al valor `administrador`. A partir de ahí ese usuario ya puede cambiar los roles de los demás desde la pantalla de Usuarios.

## Servicios externos

### Supabase

Es donde viven los datos, la autenticación y las reglas de negocio. Se configura con las variables de entorno descritas arriba. **Ninguna llave se guarda en el repositorio.**

### n8n y Telegram, para los recordatorios automáticos

El flujo está en [`n8n/recordatorios.json`](n8n/recordatorios.json) y se importa desde n8n con **Import from File**. El archivo contiene solo las referencias a las credenciales, nunca sus valores, por eso se puede compartir sin riesgo.

Después de importarlo hay que crear dos credenciales dentro de n8n:

| Credencial | Qué lleva | De dónde sale |
| --- | --- | --- |
| Supabase API | La URL del proyecto y la **llave secreta** | Supabase → Project Settings → API Keys → Secret keys |
| Telegram API | El token del bot | El bot que entrega @BotFather en Telegram |

También hay que poner el identificador del chat de destino en el nodo de Telegram, que en el archivo viene como `TU_CHAT_ID`.

El flujo se ejecuta todos los días a las 9:00, hora de la Ciudad de México. Consulta las vistas `vista_pagos_pendientes` y `vista_sesiones_proximas` y envía un solo mensaje con los grupos que deben dinero y las sesiones de los próximos dos días.

> **La llave secreta de Supabase y el token del bot nunca se escriben en el repositorio, ni en un documento, ni en una captura de pantalla.** Viven únicamente en las credenciales de n8n. La llave secreta se salta todas las reglas de seguridad por fila, así que quien la tenga puede leer y modificar cualquier dato.

## Estructura del proyecto

```
src/
  routes/_authenticated/   Las pantallas protegidas del sistema
  routes/auth.tsx          Inicio de sesión
  routes/registro.tsx      Alta de cuenta
  components/graduify/     Componentes propios de la aplicación
  components/ui/           Componentes base reutilizables
  lib/                     Lógica de negocio y funciones de servidor
  integrations/supabase/   Cliente y middleware de autenticación
  test/                    Pruebas automatizadas
supabase/
  migrations/              Los tres scripts de creación, en orden
  seed.sql                 Datos ficticios de demostración
n8n/
  recordatorios.json       Flujo de recordatorios automáticos
pruebas/
  casos_de_prueba.md       Plan de pruebas del módulo de acceso
docs/
  capturas/                Capturas de pantalla del sistema en uso
```

## Pruebas

```sh
npm test
```

Las pruebas cubren la lógica de negocio del lado de la aplicación: estados válidos de cada entidad, cálculo de saldos y porcentajes de avance, orden de las listas, disponibilidad de togas por fecha, cálculo de la cotización según el número de alumnos y la traducción de los errores que devuelve PostgreSQL.

El plan de pruebas manuales del módulo de acceso está en [`pruebas/casos_de_prueba.md`](pruebas/casos_de_prueba.md), con sus casos, resultados esperados y resultados obtenidos.

## Decisiones de seguridad

Todas las tablas tienen Row Level Security activo y ninguna pantalla consulta la base de datos sin una sesión válida.

Las políticas de las tablas de operación otorgan lectura y escritura a cualquier usuario autenticado. Es una decisión deliberada: el sistema atiende a un solo negocio, donde el administrador y el vendedor trabajan sobre la misma cartera de escuelas, grupos y pagos, así que segmentar los registros por usuario impediría operar. La separación de privilegios se resuelve por rol y no por propietario del registro: el catálogo de `servicios`, que define los precios, es la única tabla cuya escritura queda reservada al administrador mediante `es_admin()`.

Las tablas `pagos` y `sesiones` guardan `perfil_id` con valor predeterminado `auth.uid()`, que registra qué usuario capturó cada movimiento y permite auditarlo sin restringir la consulta.

Las dos vistas que consume el proceso de recordatorios se configuraron con `security_invoker = true` y se les retiró el acceso anónimo, para que respeten las mismas reglas que sus tablas.

El archivo `src/integrations/supabase/client.ts` contiene la URL del proyecto y la llave publicable. Esa llave está diseñada para viajar al navegador y no otorga acceso por sí sola: lo que protege los datos son las políticas de seguridad por fila.

### Limitación reconocida

El registro de cuentas está abierto y quien se da de alta recibe el rol de vendedor de forma automática. En un sistema en producción el alta la haría el administrador. Se deja así porque el alcance de esta entrega es un prototipo funcional.

## Equipo

El proyecto arrancó con tres integrantes. Sergio se incorporó en la última etapa y tomó un bloque de trabajo que podía avanzar en paralelo.

| Integrante | Responsabilidad |
| --- | --- |
| **Eduardo** | Responsable técnico. Diseño e implementación de la base de datos con sus reglas de negocio, desarrollo de los módulos de la aplicación, integración con Supabase y administración del repositorio. Cinco entrevistas del estudio. |
| **Mauricio** | Analista de investigación y documentador. Diseño del cuestionario, análisis de resultados, gráficas, expediente del estudio de mercado y documento del proyecto. Cinco entrevistas del estudio. |
| **Joshua Hurtado Aponte** | Analista y modelador. Documento de requerimientos con su trazabilidad y clasificación por etapas, los cinco diagramas UML, arquitectura lógica, verificación de coherencia entre modelo, base de datos y código, y pruebas de interfaz. Cinco entrevistas del estudio. |
| **Sergio Abelardo Bello Valenzo** | Automatización, pruebas y entrega. Flujo de recordatorios, manejo seguro de credenciales, plan y ejecución de pruebas, revisión de seguridad del repositorio y video demostrativo. Cinco entrevistas del estudio. |

## Documentación

- **Documentación del proyecto**, con el plan, la descripción detallada del software, los recursos y los cinco diagramas UML.
- **Expediente del estudio de mercado**, con el cuestionario, el registro de las 20 entrevistas, la base de datos de respuestas, las gráficas y el análisis.

Ambos se entregan como documentos PDF junto a este repositorio.
