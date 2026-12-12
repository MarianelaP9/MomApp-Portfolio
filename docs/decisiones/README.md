# Decisiones de etapa técnica 01 y pendientes de producto

La autorización del 29 de noviembre de 2026 sustituye la espera de aprobación para el alcance técnico local de etapa 01. No convierte el PDF v1.0 completo en especificación aprobada. La [ampliación v1.1](../requerimientos/v1.1-ampliacion.md) registra las decisiones expresas.

| ID previo | Estado actual | Resolución o límite |
| --- | --- | --- |
| D-001 | Aprobación parcial | Etapa 01 autorizada expresamente; requisitos completos y uso de datos reales siguen pendientes |
| D-002 | Resuelto para 01 | Next.js, React, TS, Tailwind, Supabase local, Docker y monolito modular multi-tenant |
| D-003 | Pendiente para turnos | No definir fecha ancla, fase inicial, horarios ni cobertura en etapa 01 |
| D-004 | Resuelto parcialmente | Administración por grupo, capacidades independientes, directorio mínimo; otorgamiento médico, promoción de administradores y acceso de persona cuidada requieren revisión futura |
| D-005 | Pendiente | Pauta y su mantenimiento profesional fuera de etapa 01 y fuera de Git |
| D-006 | Pendiente para datos reales | Proveedores, región, retención, consentimiento y procesamiento IA no aprobados |
| D-007 | Pendiente para producción | Costos, límites y restauración; no se contratan servicios |
| D-008 | Pendiente P2 | Voz, push y adjuntos no implementados |
| D-009 | Parcial | Pruebas automatizadas y emulación responsive ahora; dos celulares físicos y revisión familiar pendientes |

## Decisiones de implementación local

1. Invitaciones nuevas: integrante sin capacidades de cuidado; no hay promoción ni autoasignación de roles. El administrador sintético se aprovisiona con script local. Las capacidades existen y se prueban, pero no se otorgan permisos clínicos mediante una UI inventada.
2. Directorio: nombres del grupo, rol y estado de acceso; sin correos ni datos privados de cuenta. Correos de invitaciones y auditoría administrativa solo para administración del grupo. Perfil privado solo propio.
3. Recibos idempotentes y auditoría contienen metadatos de administración mínimos. Su conservación de producción no se ha decidido; no se guardan datos clínicos ni conversaciones.
4. Solo correos sintéticos `.test`, en Mailpit local. Se bloquean URLs remotas en la configuración y scripts de bootstrap. Los enlaces de Auth tienen destino fijo.
5. Docker: la verificación real detectó puertos de Supabase en todas las interfaces pese a la opción del bridge. Se detuvo la instancia antes de cargar cuentas y se implementó publicación explícita por un transporte local efímero, sin modificar el daemon ni otros proyectos. Los puertos efectivos se verifican en cada arranque seguro.
6. PR técnica dependiente de `docs/fase-00` mientras la PR documental #1 siga abierta. No se modifica ni fusiona `main`. Tras aprobar y fusionar la documentación podrá cambiarse la base de la PR técnica de manera revisada.

## Reconciliación documental

El clon oficial ya existía, estaba en `docs/fase-00` y sin cambios locales. Se conservaron los ocho archivos de la PR documental. La revisión previa del directorio original se incorporó de forma seleccionada a `docs/revision-inicial/`, como antecedente histórico anonimizado; no se copió el PDF con nombres, extracciones ni configuración local.

Los antecedentes describen el estado anterior de revisión. Para el estado vigente usar README, ampliación v1.1, arquitectura, instalación, trazabilidad y validación de etapa 01. Se conservan los 37 RF, 13 RNF y 10 CA, sin presentar como implementados los módulos futuros.
