# Decisiones y contradicciones de MomApp

## Decisiones necesarias para comenzar etapa 01

| ID | Hallazgo | Propuesta concreta para revisar | Efecto mientras esté pendiente |
| --- | --- | --- | --- |
| D-01 | El prompt requiere versión aprobada, pero portada, introducción y cierre del PDF declaran borrador | Confirmar si este PDF se aprueba para etapa 01 con las aclaraciones de este diálogo, o identificar la versión que lo sustituye | No iniciar implementación de acceso, roles ni migraciones |
| D-02 | RF-002 no precisa acceso del administrador técnico a datos de cuidado ni alcance de «según permisos» | Separar rol técnico de permisos de consulta y registro. Gestionar integrantes no concede acceso clínico automáticamente; autorizar capacidades por miembro y por grupo | No codificar una jerarquía de permisos inventada |
| D-03 | El alcance futuro ahora comprende otras familias | Beta de un grupo; claves por grupo y pruebas de dos grupos sintéticos desde etapa 01; apertura de creación de grupos después de beta | Diseño incorporado; no activar alta pública ni seleccionar proveedores |

No hacen falta nombres reales ni permisos asignados a familiares concretos para desarrollar con datos sintéticos. Sí hace falta confirmar la política general de acceso que se probará en etapa 01.

## Decisiones antes de los módulos respectivos

| ID | Tema | Pregunta o propuesta revisable | Momento |
| --- | --- | --- | --- |
| D-04 | Turnos | Confirmar lunes ancla, si corresponde a A o B, responsable de configuración, identidad de referencias ambiguas y política de cobertura; no inferir horarios | Antes de generar calendario real en 02 |
| D-05 | Pautas | Confirmar quién puede mantenerlas, cómo verifica la indicación profesional y cómo se tratan tomas dudosas; ningún rol técnico ni asistente obtiene este permiso automáticamente | Antes de 03 con datos reales |
| D-06 | Cuidados y alimentación | Acordar tipos de registros, ventana de higiene y preferencias, identificando sus fuentes | Antes de configuración real en 03 |
| D-07 | Consentimiento y privacidad | Acordar acceso de la persona cuidada, información mínima, conservación, exportación y eliminación legítima | Antes de datos reales |
| D-08 | Auditoría y eliminación | RNF-003 requiere historial y también eliminación por privacidad. Proponer auditoría de cambios necesaria, sin retención indefinida ni copia indiscriminada de texto sensible; definir tratamiento de respaldos | Antes de producción |
| D-09 | Proveedores y costos | Revisar alojamiento, región, condiciones de datos, respaldo y presupuesto; no dar por gratuito ningún entorno gestionado | Antes de crear recursos remotos o habilitar pagos |
| D-10 | IA | Aprobar datos mínimos enviados, retención, proveedor, límites de uso y presupuesto | Antes de integrar IA remota en 04 |
| D-11 | Varias familias | Definir quién crea grupos, si puede hacerlo sin invitación, cómo se obtiene consentimiento, límites y quién invita o revoca; proponer que soporte de plataforma no tenga acceso ordinario a datos de cuidado | Después de beta, antes de abrir alta de familias |
| D-12 | Cuenta en varios grupos | Proponer membresías independientes y sin autoridad global; decidir si el selector multigrupo se habilita durante beta | Antes de habilitar más de un grupo por cuenta |
| D-13 | Dispositivos y recuperación | Elegir celulares de prueba, persona de prueba de usabilidad y procedimiento de recuperación/restauración | 01 para entorno local; 05 para aceptación final |

## Contradicciones y supuestos explícitos

1. El PDF excluye múltiples familias del alcance inicial (página física 3). La usuaria solicita evolución posterior a múltiples familias. Se conserva beta privada con un grupo y se elimina la suposición de grupo único en el diseño. El resto de los requisitos se aplica dentro de cada grupo.
2. El PDF nombra familiares en la tabla de personas, pero mantiene identidades como pendientes en la revisión final. No se convierten esas menciones en identidades aprobadas, usuarios semilla ni privilegios por parentesco.
3. La propuesta tecnológica aparece como revisable en el PDF; el prompt la pide como base. Se propone conservarla sin añadir backend Django ni microservicios. Usar Supabase local no aprueba Supabase remoto ni sus condiciones comerciales.
4. La etapa 01 debe probar permisos, pero la política de permisos aún no está cerrada. Una matriz propuesta permite revisión; no basta para afirmar que la autorización implementada está aprobada.
5. Manifest e instalación PWA se sitúan en etapa 05. La etapa 01 prepara una interfaz web responsive, sin prometer instalación completa, escritura offline ni caché de datos sensibles.

## Registro de cambios de alcance

| Fecha local | Origen | Cambio |
| --- | --- | --- |
| 29 de noviembre de 2026 | PDF v1.0 | Fuente inicial en estado de borrador |
| 29 de noviembre de 2026 | Aclaración de la usuaria en este chat | Preparar grupos familiares para expansión tras beta; primer uso privado con un grupo |

Ninguna propuesta de esta revisión se considera aprobación familiar, clínica, comercial o de producción.
