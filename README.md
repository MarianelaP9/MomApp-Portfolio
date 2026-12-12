# MomApp · Portafolio

**En desarrollo · Etapa técnica 01 y UX 01.1.** Aplicación web adaptable a móviles para coordinar el cuidado familiar con acceso privado y permisos separados. Esta edición muestra una base funcional y documentada; los módulos de cuidados todavía son ejemplos visuales.

Proyecto personal de Marianela Pareja ([MarianelaP9](https://github.com/MarianelaP9)), según el historial verificado del origen privado. Esta copia tiene historial independiente y conserva el diseño y la lógica de la versión avanzada, sin modificar el repositorio original. [Créditos y procedencia](CREDITS.md).

## Qué funciona y qué está pendiente

| Implementado | En desarrollo / demostración |
| --- | --- |
| Acceso por invitación, recuperación y cierre de sesión | Registro de cuidados y turnos reales |
| Grupos familiares independientes y membresías | Medicación, alimentación, higiene y citas |
| Permisos de lectura, registro y administración independientes | Asistente, sincronización Realtime y PWA completa |
| RLS, auditoría, revocación y protección del último administrador | Validación con celulares físicos y personas usuarias |
| Navegación responsive, menú móvil, preferencias de texto y accesibilidad | Producción, proveedores y tratamiento de datos reales |

El rol administrador no concede acceso automático a información de cuidado. La aplicación utiliza exclusivamente datos sintéticos y Supabase local; no tiene registro público ni operaciones clínicas reales.

## Capturas reales de la versión 01.1

![Dashboard de escritorio con datos sintéticos](docs/capturas/etapa-01-ui/despues-escritorio.png)
<img src="docs/capturas/etapa-01-ui/despues-movil.png" alt="Dashboard móvil de demostración" width="300"> <img src="docs/capturas/etapa-01-ui/despues-movil-menu.png" alt="Menú móvil" width="300">

Son capturas existentes de la aplicación original avanzada con cuentas ficticias; la preparación de esta copia no rediseña componentes ni pantallas. [Detalle de UX y límites de la validación](docs/ui-etapa-01-1.md).

## Tecnologías y arquitectura

Next.js 16, React 19, TypeScript, Tailwind CSS, Supabase Auth/PostgreSQL local, Row Level Security, Docker, Vitest, Playwright, axe y pgTAP. Las acciones de servidor validan sesión y permisos; la base aplica aislamiento por grupo mediante RLS y claves compuestas. Las operaciones críticas utilizan transacciones, versiones e idempotencia. [Arquitectura](docs/arquitectura/README.md).

## Ejecutar la demostración local

Requisitos: Git, Node.js 24.11.1 compatible con el rango del proyecto y Docker con Compose. No se necesita un proyecto Supabase remoto.

```sh
git clone https://github.com/MarianelaP9/MomApp-Portfolio.git
cd MomApp-Portfolio
npm ci
npm run db:start
npm run local:env
npm run local:seed
docker compose up -d --build
```

Abrir **http://127.0.0.1:5300**. Esta edición usa proyecto/red/volúmenes `momapp-portfolio` y puertos Supabase 55320–55324, separados del desarrollo privado. `db:start` comprueba publicación únicamente en loopback; no lo sustituya por un arranque sin esa protección.

Las siete cuentas ficticias y sus contraseñas aleatorias se generan en **`.env.demo`**, ignorado por Git. `.env.local` se obtiene de la instancia local y contiene únicamente su configuración. No se incluyen contraseñas ni claves privadas en este repositorio. Ambos archivos se conservan si ya existen; no copie los del original.

Para ejecutar Next.js directamente en el anfitrión después de iniciar y sembrar Supabase:

```sh
npm run dev -- --port 5300
```

Detener conservando los datos:

```sh
docker compose down
npm run db:stop
```

[Instalación detallada](docs/instalacion.md) · [Guía de uso y cuentas por capacidad](docs/guia-local.md).

## Verificación

**Actions aprobado:** 12 unitarias, 13 de integración, 49 comprobaciones RLS y 23 de navegador/accesibilidad; compilación aprobada.

```sh
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run db:test
npm run build
npm run test:e2e
```

Integración y pgTAP requieren Supabase local con los fixtures; navegador requiere además Next.js en el puerto 5300. Son pruebas reales de acceso privado, dos grupos, manipulación de identificadores, revocación, invitaciones, recuperación y accesibilidad. [Resultados de esta edición](docs/VERIFICACION-PORTFOLIO.md) · [GitHub Actions](https://github.com/MarianelaP9/MomApp-Portfolio/actions).

## Seguridad y alcance

No se distribuyen datos familiares, PDFs privados, archivos de entorno, claves, respaldos ni registros de salud. El origen privado y sus servicios permanecen intactos. Los ejemplos de cuidados no representan pautas ni hechos reales. Esta etapa es una demostración técnica en desarrollo; no está preparada para uso clínico ni producción.
