# Propuesta de arquitectura e implementación de MomApp

## Enfoque

Monolito modular con Next.js, React, TypeScript estricto y Tailwind CSS. Supabase aporta PostgreSQL, Auth y posteriormente Realtime. La interfaz, las operaciones de servidor y los módulos de negocio comparten repositorio. Las reglas de negocio se separan de componentes y acceso a datos, sin introducir microservicios, backend REST general ni arquitectura hexagonal completa.

Se propone alojamiento gestionado compatible con Next.js y HTTPS, sujeto a revisión de privacidad, región, costos y respaldo. No se crea proyecto remoto ni se despliega en etapa 01. La integración del asistente ocurre en etapa 04; no se añaden SDK, clave o llamadas de IA antes de esa etapa.

La beta sirve a un grupo familiar, pero `care_groups` y `memberships` son la base del modelo. Todas las funciones de cuidado operan sobre un grupo autorizado. Preparar ese aislamiento desde ahora evita que la expansión posterior exija introducir `group_id` sobre datos mezclados. No se añaden funciones públicas de alta, facturación o soporte global a la beta.

## Etapas y condiciones de salida

| Etapa | Entregable previsto | Condición verificable para avanzar |
| --- | --- | --- |
| 01 | Proyecto local, `.env.example` sin valores, acceso por invitación local, recuperar acceso y cerrar sesión, roles y permisos aprobados, esquema mínimo con aislamiento por grupo, demo responsive sintética, documentación y pruebas | Migraciones reproducibles, autorización y RLS probadas contra Supabase local; navegación móvil revisada; lint, tipos y pruebas ejecutadas; sin datos reales ni servicios remotos |
| 02 | Dashboard y feed persistentes, historial, calendario, turnos alternados, excepciones aceptadas y tareas voluntarias | CA-01, CA-02 y CA-09; alternancia a través de meses y años; sincronización y reconexión verificadas |
| 03 | Formularios manuales de medicación, cuidados, salud, citas, comidas e insumos | CA-03 a CA-07 y CA-10; retroactividad, concurrencia, correcciones e idempotencia verificadas |
| 04 | Asistente de texto con herramientas limitadas, lectura autorizada y borradores confirmados | CA-08 y CA-09; confirmación vinculada al contenido y versión, datos mínimos, límites y funcionamiento manual ante fallo de IA |
| 05 | PWA, pruebas familiares, revisión de seguridad, respaldo y preparación de producción | Dos celulares reales, persona con baja familiaridad tecnológica, restauración ensayada y decisiones de privacidad y proveedores aprobadas |
| Después de beta | Alta de otros grupos familiares y gestión de sus miembros; todas las funciones restringidas al grupo activo | Onboarding y consentimiento aprobados, aislamiento adversarial entre familias, límites y costos revisados; sin acceso automático del operador a datos de cuidado |
| P2 | Adjuntos, voz y push según necesidad | Consentimiento, permisos y pruebas específicos por función |

La ampliación solicitada por la usuaria cambia el diseño de datos desde 01, pero no adelanta la implementación de los módulos de 02 a 05.

## Modelo mínimo propuesto para etapa 01

Nombres y campos son una propuesta, no migraciones aplicadas. UUID para identificadores; `date` para días locales; `timestamptz` para instantes. El servidor asigna autor, creación y actualización. Los registros mutables tienen `version` entero positivo. No se almacena parentesco como fuente de permisos.

| Tabla | Campos relevantes | Restricciones y relaciones |
| --- | --- | --- |
| `profiles` | `user_id`, nombre visible sintético en desarrollo | PK y FK a `auth.users`; solo información mínima de cuenta; no guardar rol global |
| `care_groups` | `id`, nombre, `timezone`, `created_by`, auditoría y versión | Zona beta America/Santiago; nombre no único globalmente; crear grupo mediante operación autorizada |
| `memberships` | `group_id`, `user_id`, rol técnico o cuidador, estado activo o revocado, capacidades aprobadas | PK compuesta `(group_id, user_id)`; FK a grupo y cuenta; una cuenta puede pertenecer a varios grupos; sin autoalta ni autoascenso |
| `recipients` | `id`, `group_id`, nombre visible, auditoría y versión | FK a grupo; UNIQUE `(group_id, id)` como destino de FK de dominio; un destinatario ficticio por grupo en pruebas; no agregar datos clínicos a 01 |
| `audit_events` | `id`, `group_id`, actor, acción, entidad, fecha servidor, motivo y versión afectada | Eventos de acceso y administración mínimos; escritura solo del servidor/transacción; no borrado desde clientes ni payload clínico indiscriminado |

Las invitaciones se resuelven con Auth y una asociación al grupo pendiente de aceptación. Si se necesita persistir esa asociación, proponer `group_invitations` con grupo, identificador opaco, destinatario mínimo, estado, expiración y creador; sin token en texto plano. Confirmar esta decisión junto al flujo de invitaciones. No duplicar contraseñas ni implementar autenticación propia.

Los datos de la demo del dashboard serán fixtures sintéticos identificados como tales. No se implementarán escrituras de medicación, turnos, salud o asistente en etapa 01. La UI distinguirá las secciones de demostración de una operación realmente guardada. No usará un selector de rol como control de acceso.

Aunque la beta tenga un grupo, las pruebas usarán dos grupos sintéticos y una cuenta con membresías distintas para demostrar aislamiento. No se crearán grupos reales adicionales.

## Modelo relacional de las etapas siguientes

Toda tabla de dominio llevará `group_id`. Las relaciones con persona cuidada o membresía usarán FK compuestas que incluyan el grupo, para impedir asociaciones entre familias incluso si se conoce un UUID válido de otro grupo.

| Área | Entidades propuestas | Restricciones principales |
| --- | --- | --- |
| Turnos | `shift_pattern_sets`, `shift_patterns`, `shifts`, `shift_changes` | Conjunto versionado con lunes ancla y fase A/B confirmados; UNIQUE `(pattern_set_id, phase, weekday)`; UNIQUE `(group_id, recipient_id, local_date)` en turnos; responsables del mismo grupo; aceptación atribuida al miembro propuesto |
| Medicación | `medication_plans`, `medication_plan_versions`, `medication_events` | Versiones inmutables de indicación profesional; UNIQUE `(group_id, plan_id, local_date, occurrence_key)`; FK a versión aplicada; clave estable para ocurrencia, sin duplicar al versionar pauta; separar hora prevista y real |
| Cuidados | `care_events`, `care_event_revisions` | Tipo, fecha del hecho, precisión de hora y fuente; motivo y versión anterior en corrección; una tarea futura no genera evento realizado |
| Salud | `observations`, `measurements`, `followups` | Tipo, unidad y valores estructurados, sistólica/diastólica cuando aplique; validar formato, sin clasificar gravedad; seguimiento con fecha y motivo |
| Citas | `appointments`, `appointment_results` | Estados restringidos, vínculo de acompañante voluntario dentro del grupo; resultado profesional diferenciado de notas familiares; sin cambio implícito de pauta |
| Alimentación | `meal_plans`, `meal_logs`, `hydration_logs`, `recipient_preferences` | Plan y consumo en tablas distintas; día local, franja de comida, fuente; sin metas ni dietas inferidas |
| Insumos | `supplies`, `supply_events` | Estado restringido a suficiente, queda poco, agotado o sin confirmar; cantidad y unidad opcionales; evento de reposición distinto de compra comprometida |
| Tareas | `tasks`, `commitments` | Estados pendiente, confirmado, realizado o cancelado; voluntario del mismo grupo; no equivalencia con turno; avisar compromisos existentes antes de confirmar |
| Reintentos | `operation_receipts` en esquema privado | UNIQUE `(group_id, actor_id, operation, idempotency_key)`; huella del contenido y resultado mínimo; misma clave y contenido retorna mismo resultado, contenido distinto produce conflicto |

Estos esquemas se detallarán antes de cada migración de dominio. No se usarán campos JSON sin restricciones como sustituto de relaciones críticas. La amplitud de los registros y su retención se ajustarán a las decisiones de privacidad.

## Migraciones propuestas

| Orden | Momento | Contenido |
| --- | --- | --- |
| 0001 | 01 | Tablas mínimas, PK, FK, estados, versión, índices de membresía y pertenencia |
| 0002 | 01 | Privilegios mínimos y políticas RLS aprobadas para cada operación; funciones de pertenencia si son necesarias |
| 0003 | 01 | Auditoría y operaciones administrativas transaccionales; asociación de invitación si se aprueba |
| 0004 en adelante | 02 | Turnos, excepciones, tareas y soporte de feed; RLS y pruebas en la misma entrega |
| Posteriores | 03 | Dominios manuales, versiones, restricciones de ocurrencia y funciones críticas |
| Posteriores | 04 | Borradores confirmados y herramientas sin acceso libre al modelo de datos |

El número definitivo de archivos se fijará al implementar. En local se recreará la base desde cero y se comprobará que las migraciones producen el mismo esquema. Las semillas serán locales, sintéticas y separadas de las migraciones; no incluirán ancla de turnos, pauta médica ni identidades reales. Los cambios se aplicarán en orden, con rollback transaccional cuando corresponda y restauración ensayada antes de producción.

## Matriz de permisos propuesta para revisión

Esta matriz no decide quién de la familia recibe cada permiso. El administrador técnico puede ser también cuidador si se le otorgan las capacidades correspondientes, sin herencia automática.

| Operación | Sin sesión, externo o revocado | Administrador técnico activo | Cuidador activo |
| --- | --- | --- | --- |
| Ver membresía propia y datos mínimos de contexto | Denegar | Permitir dentro de su grupo | Permitir dentro de su grupo |
| Invitar, configurar y revocar miembros | Denegar | Permitir con auditoría | Denegar |
| Leer información de cuidado | Denegar | Solo con capacidad de lectura explícita | Con capacidad de lectura explícita |
| Registrar y corregir hechos | Denegar | Solo con capacidad de registro explícita | Con capacidad de registro explícita |
| Mantener pauta médica | Denegar | Requiere autorización específica y verificación profesional, fuera de 01 | Igual, fuera de 01 |
| Aceptar turno o compromiso por otra persona | Denegar | Denegar; corrección excepcional de turno solo con justificación según RF-010 | Denegar |
| Cambiar rol propio o entrar en otro grupo por ID | Denegar | Denegar | Denegar |
| Escribir o borrar auditoría directamente | Denegar | Denegar | Denegar |

Hay que cerrar alcance de consulta de la lista de miembros y de auditoría antes de implementar las políticas: los datos administrativos también son privados. La propuesta de mínimo privilegio no debe ocultar información necesaria para la coordinación una vez aprobada su visibilidad.

## Estrategia de RLS y operaciones de servidor

Por cada tabla expuesta se definirán privilegios y políticas específicas de SELECT, INSERT, UPDATE y DELETE, con pertenencia activa obtenida de base de datos. El `group_id` enviado por un cliente solo selecciona contexto; nunca prueba autorización. `auth.uid()` determina la identidad. No se usan metadatos editables por el usuario como fuente de rol.

La propuesta sigue la distinción de Supabase entre privilegios de tabla y políticas de filas: ambos deben limitarse y probarse. Las claves privilegiadas que omiten RLS se mantienen fuera del cliente. Véase [documentación oficial de RLS de Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security).

Para evitar recursión de políticas sobre membresías, revisar una función auxiliar mínima en esquema privado con `search_path` fijo, sin SQL dinámico ni parámetros de actor confiados al cliente. Revocar permisos de ejecución innecesarios. Las funciones con privilegios elevados deberán comprobar actor, pertenencia, capacidad y contexto en cada llamada; su privilegio no sustituye esas comprobaciones.

No se permite al cliente actualizar `group_id`, autor, rol, estado de membresía ni auditoría por una política amplia de actualización de perfil. Los endpoints, acciones y RPC validan sesión, entrada y permisos independientemente de la UI. RLS y FK compuestas constituyen una segunda barrera. Las vistas expuestas deben respetar los permisos del invocador; no crear vistas que eludan RLS.

Revocar una membresía bloqueará la próxima lectura o escritura aunque el JWT siga vigente. Las suscripciones se revisarán en 02, cerrando el canal revocado, volviendo a consultar tras reconexión y sin publicar eventos de una familia a otra. La autorización no se basa solo en claims que puedan quedar obsoletos.

Cada operación crítica se ejecutará en una transacción: autorización actual, clave idempotente y huella, bloqueo o versión esperada, validación, cambio, auditoría y recibo de resultado. Un error revierte el conjunto. Las correcciones requieren motivo y versión previa; un conflicto solicita revisión en vez de sobrescribir.

En 04, la confirmación de un borrador quedará vinculada al actor, grupo, contenido exacto, versión y expiración. Editar o cambiar grupo invalida la confirmación anterior. La herramienta no podrá convertir instrucciones del mensaje en permisos ni ejecutar SQL arbitrario.

## Estructura de carpetas propuesta

```text
app/
  (auth)/
  (private)/
  layout.tsx
  globals.css
components/ui/
features/
  auth/
  groups/
  dashboard/
  shifts/
  care/
  medication/
  health/
  appointments/
  meals/
  supplies/
  tasks/
  assistant/
lib/
  auth/
  supabase/
  time/
  validation/
supabase/
  migrations/
  tests/
  seed.sql
tests/
  unit/
  integration/
  e2e/
docs/
public/
.env.example
```

Solo se crearán módulos usados por etapa 01 al implementar, evitando carpetas vacías y pantallas que aparenten funciones terminadas. La sesión permanecerá en mecanismos seguros de Auth, sin secretos privilegiados expuestos en variables `NEXT_PUBLIC_*`.

La futura `.env.example` documentará nombres y finalidad con valores vacíos o marcadores sin credenciales: URL de Supabase local, clave pública local, origen local y configuración de demo. Cualquier clave administrativa requerida por el flujo de invitación será exclusivamente de servidor y local. Producción e IA estarán ausentes de la configuración inicial.

## Interfaz, PWA y pruebas

Demo sintética con fecha de contexto claramente visible, Inicio, tarjetas de novedades y navegación accesible. Datos desconocidos se presentan como «sin configurar» o «sin información». Nada indica que se administró medicación o se realizó un cuidado por existir una planificación.

Texto base entre 16 y 18 px, controles de al menos 44 px, foco visible, etiquetas, contraste objetivo WCAG 2.2 AA, navegación con teclado y zoom, y estados de error y carga. El contenido no depende solo del color. El grupo activo se identifica claramente cuando exista selector; al cambiarlo se vacían datos y borradores del anterior.

La PWA completa se valida en 05, con manifest, iconos e instrucciones, manteniendo uso desde navegador sin instalación. Next.js admite manifest estático o generado en `app`; véase [documentación oficial de manifest](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/manifest). No se habilitará caché de salud ni escritura offline por defecto.

En 01 se necesitan pruebas unitarias de validación y permisos, integración contra PostgreSQL/RLS real con usuarios sintéticos y pruebas de navegación/autenticación. Las pruebas de RLS deben asumir roles de cliente; ejecutar consultas solo como propietario o cuenta privilegiada no demuestra aislamiento. La suite incluirá accesos permitidos y denegados para cada tabla expuesta, manipulación de IDs y dos grupos.

Los flujos de dominio incorporarán pruebas de fechas locales, concurrencia e idempotencia cuando se implementen. Las pruebas de IA validarán propiedades y casos adversariales, no prometerán ausencia universal de invenciones. Cada etapa entregará comandos y resultados efectivamente ejecutados; una prueba planeada nunca contará como aprobada.
