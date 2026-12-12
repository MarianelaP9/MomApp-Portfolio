# Instrucciones permanentes para agentes de MomApp

## Alcance autorizado

El mensaje de inicialización definitiva del 29 de noviembre de 2026 autoriza únicamente etapa técnica 01 local: Next.js, Docker, Supabase local, acceso privado, invitaciones, grupos, membresías, RLS, auditoría, datos sintéticos, demo y pruebas. No implementar aún operaciones reales de turnos, medicamentos, cuidados, salud, alimentación, citas ni asistente. Detenerse al completar la entrega de etapa 01.

## Requisitos y privacidad

Leer README, `docs/requerimientos/v1.1-ampliacion.md`, arquitectura, decisiones y trazabilidad. El PDF v1.0 completo ya fue leído; su resumen preserva 37 RF y 13 RNF, pero sigue siendo borrador. La aprobación de 01 no aprueba la especificación completa, datos reales de salud, proveedores ni producción. No copiar fuentes con nombres familiares, registros, credenciales o extracciones al repositorio.

Usar solo datos sintéticos. No inventar fechas ancla, horarios, pautas ni hechos reales. No diagnosticar, prescribir ni compensar dosis. Informar sin mandar, sin reproches, rankings, comentarios sociales ni asignaciones unilaterales. Diferenciar previsto, realizado, pendiente y sin confirmar.

## Seguridad

Modelo por grupos desde la base, con pertenencia activa y permisos independientes. Administración familiar no otorga lectura ni registro de cuidado. Nunca confiar en IDs o roles del cliente, parentesco ni metadatos editables. Validar en servidor y RLS; probar dos grupos, revocación y manipulación de identificadores. Ningún usuario puede elevar sus roles ni borrar auditoría. Proteger al último administrador activo.

Operaciones críticas transaccionales e idempotentes, con versiones y auditoría mínima. Futuro asistente: herramientas tipadas, sin SQL libre ni escritura sin confirmación humana. No conservar conversaciones por defecto.

Secretos solo en servidor y archivos locales ignorados; nunca imprimirlos ni incluirlos en Git, logs, capturas o PR. Sin Supabase remoto, OpenAI, Vercel, pagos ni registro público. Confirmar antes de usar datos reales o decidir permisos clínicos ambiguos.

## Entorno y calidad

Edición pública independiente `MarianelaP9/MomApp-Portfolio`, en desarrollo. El original `MarianelaP9/momapp` permanece privado y protegido. Publicación inicial autorizada en este chat; futuras mejoras requieren revisión y no deben modificar el original. Supabase CLI administra su stack y Compose solo Next.js.

Arrancar Supabase mediante `npm run db:start`, que limita los puertos efectivamente a loopback; no omitir esa protección con un `supabase start` directo. No montar socket Docker en la aplicación ni exponer daemon TCP. No ejecutar reset, borrar volúmenes ni purgar bases sin autorización. No reinstalar herramientas operativas.

Mantener accesibilidad mobile-first en español de Chile, texto legible, controles de 44 px y foco visible. Ejecutar lint, tipos, unitarias, integración, RLS y pruebas de navegador cuando corresponda. Reportar resultados reales y sus límites; emulación no sustituye celulares físicos.

## Herramientas

Postman CLI está disponible para comprobaciones HTTP locales. No enviar tráfico ni resultados de pruebas con datos privados a un workspace remoto.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
