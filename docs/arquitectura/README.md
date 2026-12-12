# Arquitectura de la etapa técnica 01

Implementación local de un monolito modular con Next.js App Router, React, TypeScript estricto, Tailwind y Supabase PostgreSQL/Auth. El alcance técnico está autorizado en [v1.1](../requerimientos/v1.1-ampliacion.md); el conjunto de requisitos de producto v1.0 sigue en borrador. No hay microservicios ni backend REST general propio.

```mermaid
flowchart LR
  B["Navegador móvil o escritorio"] -->|"HTTP local 127.0.0.1:5300"| N["Next.js: UI y acciones de servidor"]
  N --> A["Supabase Auth local"]
  N -->|"JWT del usuario"| R["PostgREST + RLS"]
  R --> DB["PostgreSQL: grupos, membresías, auditoría"]
  N -->|"Solo enviar invitación local"| IA["Auth Admin: clave solo servidor"]
  IA --> M["Mailpit local"]
  C["Supabase CLI en Windows"] --> S["Stack Supabase en Docker"]
  D["Docker Compose"] --> N
```

El navegador utiliza formularios y acciones de Next.js. Las cookies de sesión son HttpOnly y SameSite=Lax. El proxy renueva sesión y consulta Auth; cada acción verifica nuevamente identidad y contexto. Las lecturas y RPC de negocio usan el JWT del usuario y RLS. La clave privilegiada solo se usa en servidor para la operación de Auth de invitación y en scripts locales, nunca para leer datos familiares en nombre del usuario.

Los datos privados no se comparten mediante caché, localStorage, analítica ni service worker. Las respuestas reciben `private, no-store`; no hay escrituras offline. Las redirecciones de autenticación son de destino fijo, y los enlaces con token no se incluyen en logs de solicitudes de desarrollo. No se persisten conversaciones ni audio.

## Modelo implementado

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "perfil propio"
  AUTH_USERS ||--o{ MEMBERSHIPS : "pertenece"
  CARE_GROUPS ||--o{ MEMBERSHIPS : "incluye"
  CARE_GROUPS ||--o{ RECIPIENTS : "aisla"
  CARE_GROUPS ||--o{ GROUP_INVITATIONS : "invita"
  MEMBERSHIPS ||--o{ AUDIT_EVENTS : "actor del grupo"
  MEMBERSHIPS ||--o{ GROUP_INVITATIONS : "invita dentro del grupo"
```

| Tabla | Relaciones y controles |
| --- | --- |
| `profiles` | PK `user_id` hacia Auth, nombre visible, timestamps y versión; solo lectura del perfil propio |
| `care_groups` | Nombre, zona America/Santiago, creador, timestamps y versión; sin unicidad global de nombre ni alta pública |
| `memberships` | PK `(group_id,user_id)`, nombre visible del grupo, rol, estado, lectura y registro independientes; registrar requiere leer |
| `recipients` | Perfil sintético mínimo; FK `(group_id,created_by)` y clave `(group_id,id)` preparada para futuras relaciones |
| `group_invitations` | Grupo, correo sintético, nombre, autor, vencimiento, estado y entrega; una pendiente por correo y grupo; sin token en tabla |
| `audit_events` | Actor del mismo grupo, acción administrativa, entidad y fecha de servidor; sin escritura o eliminación desde cliente |
| `private.operation_receipts` | Grupo, actor y UUID de solicitud únicos; operación, contenido mínimo y resultado para reintentos; no expuesta por API |

Las migraciones están en `supabase/migrations/`. La primera crea tablas, restricciones, privilegios y RLS; la segunda, RPC transaccionales para crear, aceptar y cancelar invitaciones y revocar acceso. Los seeds se ejecutan aparte y no alteran cuentas existentes ni revocaciones en cada arranque.

Cada RPC sensible bloquea el grupo para serializar operaciones administrativas y comprueba membresía vigente. El mismo identificador y contenido retorna el resultado anterior; cambiar contenido produce conflicto. Las revocaciones usan versión esperada, protegen al último administrador y cancelan invitaciones pendientes de quien perdió la administración.

La entrega de correo de Auth y la transacción SQL no forman una única transacción distribuida. Se registra primero una invitación pendiente, después se solicita el correo local y se confirma su estado. Si falla la entrega, se mantiene pendiente y la UI informa el fallo; la aceptación nunca duplica membresías. Un reintento de correo tras un corte puede producir más de un mensaje, sin duplicar acceso. No se afirma entrega exactamente una vez.

## Aislamiento y permisos

| Recurso | Lectura | Escritura |
| --- | --- | --- |
| Perfil privado | Cuenta propia autenticada | Sin escritura directa en etapa 01 |
| Grupo y directorio | Miembro activo del grupo | Aprovisionamiento local y RPC limitadas |
| Persona cuidada sintética | Capacidad de lectura y membresía activa | Sin operaciones de dominio en 01 |
| Invitaciones | Administración del grupo o destinatario confirmado de una pendiente vigente | RPC, nunca inserción directa |
| Auditoría | Administración del grupo | Solo inserción desde operaciones autorizadas |

No se confía en `group_id`, UUID, rol enviado por formulario ni metadatos editables del usuario. Un rol de administrador en una familia no tiene efecto en otra. La pertenencia se consulta en PostgreSQL, por lo que una revocación bloquea nuevas operaciones aunque el JWT no haya vencido. El selector visual de grupo queda pendiente; el contexto solicitado en URL se valida en servidor y toda consulta se limita a ese grupo.

## Red Docker

Compose publica Next.js en `127.0.0.1:5300`. Next.js dentro de Docker usa `http://supabase_kong_momapp-portfolio:8000`, mientras que en Windows usa `http://127.0.0.1:55321`. La URL pública se mantiene en loopback. No se confunde localhost del contenedor con Windows.

Supabase CLI usa la red dedicada `momapp-portfolio`. En Docker Desktop 29.8.0 se observó que configurar únicamente `host_binding_ipv4=127.0.0.1` no limitaba sus puertos. Por ello `npm run db:start` ejecuta la CLI a través de un transporte efímero de named pipe en Windows (socket Unix en otros anfitriones), que fija `HostIp=127.0.0.1` exclusivamente en las creaciones del proyecto `momapp-portfolio`. El relay se cierra al terminar, no escucha TCP, no cambia el daemon y no monta su socket dentro de la aplicación. Se verifica además la publicación efectiva; si se detecta otra interfaz, se detiene la instancia conservando persistencia.

No usar `npx supabase start` directamente en este entorno: omite esa protección observada como necesaria. Los volúmenes de Supabase los gestiona su CLI; Compose solo define dependencias y caché de Next.js. `down` y `db:stop` conservan persistencia; no se ejecutan `reset`, `down -v` ni purgas.

## Fuentes técnicas

La implementación combina privilegios de tabla y políticas por operación según [RLS de Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security). La sesión sigue el modelo de cliente de servidor y renovación descrito en [SSR con Supabase](https://supabase.com/docs/guides/auth/server-side/creating-a-client). Las [opciones locales de la CLI](https://supabase.com/docs/guides/local-development/cli/config) se versionan en `config.jsonc`, formato generado por la CLI instalada.
