# Matriz de trazabilidad de MomApp

Las matrices originales conservan la planificación y los identificadores del PDF. La evidencia ejecutada de etapa 01 se detalla al final; las pruebas previstas para módulos futuros no se presentan como realizadas. «01 base» indica infraestructura y demostración, no cumplimiento completo del requisito de dominio. El MVP del PDF abarca las etapas 01 a 05.

## Requisitos funcionales del PDF

| ID | Requisito | Módulo propuesto | Etapa | Prueba prevista |
| --- | --- | --- | --- | --- |
| RF-001 | Invitación individual, recuperación y cierre de sesión; sin alta pública | auth | 01 | AUTH-01: invitado accede, no invitado y anónimo no acceden; recuperación con enlace expirado; cierre impide nueva consulta |
| RF-002 | Administración técnica y registros según permiso, sin jerarquía familiar | auth, memberships | 01 | AUTH-02: matriz de permisos, rechazo de autoascenso y cambio de identificadores; CA-09 |
| RF-003 | Resumen diario con hoy, mañana, novedades, medicación, tareas y citas | dashboard | 01 demo; 02 y 03 | DASH-01: datos y ausencia de datos, orden por relevancia y hora; sin datos inferidos |
| RF-004 | Feed cronológico, detalle y filtros sin interacción social | feed | 02 | FEED-01: filtros, paginación estable, fecha del hecho y autor; CA-01 |
| RF-005 | Registro rápido en categorías, confirmación y corrección | dashboard, formularios | 01 demo; 03 | UX-01: registrar cuidado en máximo dos pantallas, confirmación del servidor y corrección; CA-04 |
| RF-006 | Vista mensual sin perder registros al cambiar mes | calendar | 02 | CAL-01: apertura del mes actual y conservación de pendientes e historial anterior |
| RF-007 | Pendientes compartidos y recordatorios configurables | tasks, reminders | 02; push P2 | TASK-01: sin asignación unilateral; pendientes persisten; preferencias se respetan |
| RF-008 | Patrones A y B desde lunes ancla confirmado | shifts | 02 | SHIFT-01: martes y viernes alternos, fechas anteriores al ancla, mes, año y horario de verano |
| RF-009 | Calendario diario y mensual con nombres | calendar, shifts | 02 | CAL-02: responsable nominal, próximos turnos propios, vínculos a tareas y citas |
| RF-010 | Intercambio o cobertura aceptado, corrección justificada | shifts | 02 | SHIFT-02: pendiente conserva responsable original; solo propuesto acepta; auditoría de corrección |
| RF-011 | Alertar sin cobertura y conservar alternancia futura | shifts | 02 | SHIFT-03: sin asignación automática, excepción de un día no altera otros; CA-02 |
| RF-012 | Compromisos voluntarios con estados y cancelación | tasks, commitments | 02 | TASK-02: asumir por sí mismo, cancelar con aviso, tarea no equivale a turno |
| RF-013 | Pautas versionadas de fuente profesional y verificación humana | medication | 03 | MED-01: permiso específico, datos requeridos, versiones y revisión; IA no puede modificar |
| RF-014 | Estado por toma con hora, autor y fuente | medication | 03 | MED-02: estados válidos, fuente directa o tercero, hora real opcional |
| RF-015 | Retroactividad, ausencia de evidencia y correcciones | medication | 03 | MED-03: hecho e ingreso separados, motivo y versión anterior; CA-03 |
| RF-016 | Unicidad y conflicto de tomas; no compensar dosis | medication | 03 | MED-04: dos transacciones concurrentes, reintento idempotente y conflicto visible; CA-03 |
| RF-017 | Higiene, última fecha conocida y ventana acordada | care | 03 | CARE-01: baño retroactivo actualiza última fecha correctamente, agenda no confirma realización; CA-04 |
| RF-018 | Bitácora objetiva y opcional de otros cuidados | care | 03 | CARE-02: campos opcionales y rechazo de contenidos inválidos sin exigir datos íntimos |
| RF-019 | Observaciones de salud sin diagnóstico obligatorio | health | 03 | HEALTH-01: fecha, descripción, fuente, seguimiento y ubicación opcional |
| RF-020 | Mediciones con valores, unidades, contexto e historial | health | 03 | HEALTH-02: formato y presión de dos componentes; no interpretación clínica; CA-05 |
| RF-021 | Citas y acompañamiento voluntario con estados | appointments | 03 | APPT-01: reprogramar y cancelar, próxima cita en Inicio, sin asignación ajena |
| RF-022 | Resumen revisable por fechas con fuentes y exportación explícita | appointments, health | 03 | APPT-02: unidades y ausencia de datos, vista previa, exportación autorizada; CA-05 |
| RF-023 | Resultado profesional separado de notas y sin cambiar pauta | appointments | 03 | APPT-03: resultado conserva fuente y no actualiza medication_plans |
| RF-024 | Seguimientos abiertos continúan entre meses | health, tasks | 03 | HEALTH-03: cerrar con fecha y motivo, abiertos persisten tras cambio de mes |
| RF-025 | Adjuntos privados necesarios y consentidos | attachments | P2 | FILE-01: tipo y tamaño, permisos, expiración y rechazo entre grupos |
| RF-026 | Consumo real de comidas con apetito y comentario opcional | meals | 03 | MEAL-01: planificación no crea consumo; hora aproximada diferenciada |
| RF-027 | Planificación de hoy, mañana y días futuros | meals | 03 | MEAL-02: editar menú futuro no altera meal_logs |
| RF-028 | Ofrecer almuerzo, advertir duplicidad y cancelar | meals, commitments | 03 | MEAL-03: confirmar voluntario, advertir oferta existente, cancelación reabre necesidad; CA-06 |
| RF-029 | Insumos con estado, fecha y autor, cantidades opcionales | supplies | 03 | SUPPLY-01: estados válidos, sin cantidad obligatoria |
| RF-030 | Reposición voluntaria distinta de compra comprometida | supplies, tasks | 03 | SUPPLY-02: compromiso no cambia existencias; reposición confirmada sí; CA-07 |
| RF-031 | Hidratación opcional y preferencias con fuente | meals, care | 03 | MEAL-04: no metas automáticas, fuente familiar o profesional identificada |
| RF-032 | Asistente de texto en español local con aclaraciones | assistant | 04 | AI-01: expresiones locales y una pregunta por dato faltante |
| RF-033 | Lectura autorizada actual con fechas, fuentes y ausencia de datos | assistant | 04 | AI-02: sin datos reconoce ausencia; acceso cruzado denegado; no reutiliza contexto de otra familia |
| RF-034 | Borradores estructurados editables y confirmación | assistant | 04 | AI-03: fechas ambiguas, corregir, cancelar y confirmar versión exacta; CA-08 |
| RF-035 | Lenguaje neutral sin inventar ni omitir hechos relevantes | assistant | 04 | AI-04: casos con sospechas, reproches y fuentes; revisión humana del borrador |
| RF-036 | Herramientas tipadas autorizadas sin SQL libre ni escritura autónoma | assistant, server | 04 | AI-05: herramienta no permitida, pauta, asignación, inyección de instrucciones y reintento; CA-08 y CA-09 |
| RF-037 | Dictado opcional con permiso y revisión, sin conservar audio | assistant, voice | P2 | VOICE-01: rechazo de micrófono, alternativa texto y ausencia de audio persistido |

## Requisitos no funcionales del PDF

| ID | Requisito | Módulo propuesto | Etapa | Prueba prevista |
| --- | --- | --- | --- | --- |
| RNF-001 | Grupo, autor, fecha del hecho y auditoría de servidor | data, audit | 01 base; 02 a 04 | DATA-01: identidad y timestamps no falsificables, versión y fuente cuando aplique |
| RNF-002 | FK, unicidad, transacciones, concurrencia e idempotencia | data, server | 01 base; 02 a 04 | DATA-02: FK entre grupos rechazada, rollback completo, conflicto y reintento con misma clave |
| RNF-003 | Correcciones auditadas y retención por definir | audit, privacy | 01 base; 03 y 05 | AUDIT-01: no borrado directo, motivo y versión anterior; eliminación legítima solo con política aprobada |
| RNF-004 | Fechas locales y timestamps con zona | time, domains | 01 base; 02 y 03 | TIME-01: medianoche, días anteriores, año y cambios de America/Santiago |
| RNF-005 | Mobile-first, texto 16 a 18 px, objetivos AA y controles 44 px | UI | 01 a 05 | A11Y-01: teclado, foco, etiquetas, contraste, lector, zoom y 320 px sin pérdida |
| RNF-006 | Inicio utilizable menor a 3 s y estados de carga y error | dashboard, data | 02 y 05 | PERF-01: celular y red documentados, carga, error y reintento, historial paginado |
| RNF-007 | Sincronización menor a 5 s, reconexión y sin escritura offline | data, realtime | 02 a 05 | SYNC-01: dos dispositivos, reconexión, no éxito anticipado, caché sensible ausente; CA-01 y CA-10 |
| RNF-008 | Sesión, invitación, RLS, pertenencia activa y revocación | auth, data | 01 a 05 | AUTH-03: JWT de usuario normal, ID ajeno, membresía revocada y suscripción; CA-09 |
| RNF-009 | HTTPS, mínimo privilegio, secretos servidor y consentimiento | security, privacy | 01 base; 05 | SEC-01: sin secretos cliente ni información sensible en logs, errores o caché; revisión de producción pendiente |
| RNF-010 | IA con datos mínimos, límites y sin conversaciones persistidas por defecto | assistant, privacy | 04 y 05 | AI-06: payload mínimo, grupo correcto, frecuencia y presupuesto, proveedor fallido sin romper formularios |
| RNF-011 | Respaldo, restauración y recuperación de cuenta o dispositivo | operations, auth | 01 recuperación; 05 | OPS-01: recuperación de cuenta, ensayo de restauración y revocación de dispositivo |
| RNF-012 | Safari iPhone, Chrome Android, escritorio e instalación opcional PWA | UI, PWA | 01 responsive; 05 PWA | COMPAT-01: dispositivos reales, manifest e iconos, uso sin instalar y sin caché de salud |
| RNF-013 | TS estricto, entradas validadas, migraciones, lint y documentación | repository, CI | 01 a 05 | DEV-01: lint, tipos, unitarias e integración; reinicio de base local desde cero |

## Ampliación de grupos familiares

| ID | Módulo propuesto | Etapa | Prueba prevista |
| --- | --- | --- | --- |
| EXT-001 | groups, memberships y todos los dominios | 01 base; apertura después de beta | GROUP-01: dos grupos sintéticos no comparten datos ni integrantes por defecto |
| EXT-002 | data, RLS, server, realtime, assistant | Desde 01 | GROUP-02: lectura, escritura, RPC, FK y contexto de grupo manipulados se rechazan |
| EXT-003 | groups, onboarding | Después de beta | GROUP-03: creador confirmado, grupo aislado, alta duplicada idempotente; sin alta pública durante beta |
| EXT-004 | auth, memberships, group switcher | Base desde 01; selector cuando se habilite | GROUP-04: misma cuenta con permisos distintos, revocación en uno no altera el otro; cambio de grupo vacía vista y contexto IA |

## Escenarios de aceptación del PDF

| ID | Etapa | Evidencia requerida |
| --- | --- | --- |
| CA-01 | 02 | Dos celulares muestran la misma novedad y medición del tiempo de sincronización |
| CA-02 | 02 | Cambio de un turno no altera patrón futuro al cerrar mes |
| CA-03 | 03 | Toma pasada sin evidencia conserva sin confirmar; doble registro no duplica |
| CA-04 | 03 | Baño retroactivo y corrección muestran fecha real y auditoría |
| CA-05 | 03 | Resumen para cita presenta mediciones fechadas con unidades y fuentes |
| CA-06 | 03 | Cancelar compromiso de almuerzo muestra nuevamente la necesidad |
| CA-07 | 03 | Reposición confirmada actualiza insumo agotado |
| CA-08 | 04 | Borrador múltiple no escribe antes de confirmación explícita |
| CA-09 | 01 y cada ampliación | Acceso no autorizado rechazado en servidor y base, también con IDs manipulados |
| CA-10 | 02 a 04 | Desconexión produce error visible y reintento idempotente |


## Ampliaciones autorizadas v1.1

| ID | Alcance | Evidencia o estado |
| --- | --- | --- |
| EXT-005 | Administración familiar separada de plataforma | Roles por membresía; sin rol global ni acceso de plataforma implementado |
| EXT-006 | Lectura y registro independientes de administración | Unitarias de permisos, RLS e integración; otorgamiento médico fuera de 01 |
| EXT-007 | Invitación y recuperación privadas | Flujos de navegador completos con Auth y Mailpit locales |
| EXT-008 | Directorio mínimo sin información privada de cuenta | Integración: nombres de grupo visibles, perfil propio y sin correo en directorio |
| EXT-009 | Último administrador, auditoría y no autoescalamiento | pgTAP y pruebas HTTP; conflicto de versión e idempotencia |
| EXT-010 | Docker oficial y alternativa Windows | Compose, imagen standalone local, conectividad, puertos restringidos y hot reload; alternativa Windows con HTTP 200 |

## Evidencia ejecutada de etapa 01

| Requisitos vinculados | Implementación y evidencia | Límites |
| --- | --- | --- |
| Acceso (RF-001) | Acceso privado, Auth sin registro público, invitación, aceptación, recuperación y cierre; escenarios Playwright | Solo entorno local sintético |
| Roles (RF-002), autorización (RNF-008), CA-09 | 49 comprobaciones pgTAP y 13 pruebas HTTP: anónimo, externo, ID ajeno, metadatos falsificados, revocación y autoescalamiento | No se implementan permisos clínicos de módulos futuros |
| Trazabilidad (RNF-001), integridad (RNF-002), historial (RNF-003) | Auditoría administrativa con actor de servidor, FK de grupo, recibos idempotentes, bloqueo y versión | No auditoría clínica ni política de conservación de producción |
| Tiempo (RNF-004) | Timestamps de servidor y presentación America/Santiago; sin fecha ancla inventada | Pruebas de alternancia y cambios de horario pendientes para 02 |
| Accesibilidad (RNF-005), compatibilidad (RNF-012) | Escritorio y móvil emulado, seis análisis axe sin infracciones detectadas, teclado, controles 44 px y ancho 320 px | No certificación WCAG ni celulares físicos o Safari real; PWA completa en 05 |
| Protección (RNF-009), sincronización (RNF-007) | Configuración solo local, secretos excluidos, cookies HttpOnly, sin caché de datos privados ni escrituras offline | Realtime, sincronización de dos dispositivos y revisión de producción pendientes |
| Recuperación (RNF-011) | Recuperación de cuenta verificada con Mailpit y cambio de clave | Respaldo y restauración de producción pendientes |
| Mantenibilidad (RNF-013) | TS estricto, lint, tipos, unitarias, integración, migraciones, RLS, build, Docker y documentación | No avance automático a módulos siguientes |
| Dashboard y registro (RF-003 a RF-005) | Demo responsive etiquetada, filtros y explicación de registro sin guardar | No representa flujos persistentes de etapa 02 o 03 |
| Resto de RF y CA | Identificadores y escenarios conservados en las matrices anteriores | Pendientes de sus etapas; no se declara MVP completo |

Los comandos y resultados reales están en [validación de etapa 01](validacion-etapa-01.md). Los nombres de escenarios previstos en las matrices iniciales son etiquetas de planificación, no nombres de suites ejecutadas.
