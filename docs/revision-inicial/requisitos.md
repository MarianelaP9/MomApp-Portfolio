# Requisitos y alcance de MomApp

## Fuente y precedencia

Fuente leída completa: `MomApp_Overleaf_v1_0.pdf`, versión 1.0 del 29 de noviembre de 2026, 14 páginas físicas. La numeración impresa va de portada sin número a página 13. Las referencias siguientes usan página física.

La portada dice «Borrador para revisión». La página 2 indica que las propuestas y preguntas abiertas no están aprobadas hasta revisión familiar; la página 14 confirma que no es una especificación cerrada ni aprobación de proveedores. No hay otra versión ni acta de aprobación en el directorio.

El prompt autoriza inspección, propuestas y etapa 01 sobre requisitos aprobados, y exige detener decisiones que afecten privacidad, tratamiento, permisos o costos. Por ello se entrega la revisión técnica antes de escribir código. La aclaración posterior de la usuaria sobre múltiples familias actualiza el alcance de evolución del PDF.

## Resumen funcional

MomApp reúne información de cuidado sin fiscalización, reproches, jerarquías por parentesco ni asignaciones unilaterales. El inicio diario y el feed son el centro de la experiencia. La interfaz será mobile-first, en español claro y accesible para personas con poca experiencia tecnológica.

El MVP completo contempla cuentas individuales por invitación; roles y permisos explícitos; novedades; turnos alternados con excepciones aceptadas; tareas voluntarias; pautas profesionales versionadas y registros de tomas; higiene y otros cuidados; observaciones, mediciones y citas; planificación y consumo de comidas separados; insumos y reposición; y asistente de texto con borradores confirmados por una persona.

El asistente consultará exclusivamente información autorizada. No diagnosticará, prescribirá, cambiará pautas, asignará personas ni guardará sin confirmación. Los formularios manuales deben funcionar aunque falle la IA. Una tarea prevista no demuestra una acción realizada; falta de evidencia no equivale a una omisión.

Todos los registros se aíslan por grupo familiar. Los hechos y su fecha se distinguen de la fecha de ingreso. Correcciones auditadas, versiones, transacciones y claves de idempotencia evitarán duplicados y sobrescrituras silenciosas. Se usará America/Santiago para la beta; no se inventarán fechas ancla, horarios, pautas, intervalos de cuidado ni hechos reales.

## Alcance por momento

| Momento | Incluye | Queda pendiente |
| --- | --- | --- |
| Revisión actual | Inventario, requisitos, trazabilidad, propuesta de datos, permisos y pruebas | Aprobación de la especificación y permisos para etapa 01 |
| Etapa 01 | Base local, acceso privado, roles aprobados, esquema mínimo por grupo, demo responsive con datos sintéticos y autorización probada | Funcionalidad completa de los módulos de cuidado |
| Beta de etapas 02 a 05 | Un primer grupo privado y sus integrantes; flujos manuales antes del asistente | Apertura a otras familias |
| Evolución posterior a beta | Creación y administración de grupos familiares independientes y todas las funciones dentro del grupo activo | Alta de familias, consentimiento, límites de uso, costos y administración de plataforma |
| P2 del PDF | Voz, push y adjuntos privados | Necesidad, privacidad, presupuesto y aceptación específicos |

No se agregará registro público, facturación, plataforma de soporte ni administración global durante etapa 01. La posibilidad futura de varios grupos se contempla en claves, restricciones, consultas y pruebas desde el diseño inicial.

## Ampliación solicitada en el diálogo

Los identificadores EXT son locales a esta revisión; no se presentan como RF aprobados del PDF.

| ID | Requisito o interpretación | Estado |
| --- | --- | --- |
| EXT-001 | Permitir múltiples grupos familiares independientes en la evolución del producto | Solicitado por la usuaria después del prompt |
| EXT-002 | Preparar desde la base todas las relaciones y autorizaciones para aislar los grupos | Consecuencia técnica propuesta de EXT-001 |
| EXT-003 | Beta con un grupo privado inicial; abrir creación de grupos para más familias después de validar la beta | Interpretación de la secuencia descrita por la usuaria |
| EXT-004 | Una cuenta puede tener membresías diferentes en varios grupos; rol y revocación por grupo | Propuesta para revisión, sin acceso automático entre grupos |

Se conservará un único contexto de grupo por operación. Cambiar de grupo requerirá una membresía activa, vaciará el estado de la vista anterior y volverá a consultar los datos permitidos. No habrá búsqueda, resumen de IA ni feed que mezcle familias.

## Aceptación que condiciona el avance

La etapa 01 termina solo con RLS probado contra una base local real y navegación móvil verificada. Una demo con un selector de rol no sustituye autenticación ni constituye evidencia de autorización.

El MVP debe satisfacer CA-01 a CA-10 del PDF. La revisión de usabilidad requiere al menos dos celulares y una persona con baja familiaridad tecnológica. Los objetivos de Inicio menor a 3 segundos y sincronización menor a 5 segundos requieren medición en condiciones documentadas; no se pueden certificar por inspección de código.
