# Validación de etapa técnica 01

> Registro histórico de la versión privada, anterior a esta copia de portafolio. Para los resultados y puertos de esta edición consulta [VERIFICACION-PORTFOLIO](VERIFICACION-PORTFOLIO.md).

Fecha local: 29 de noviembre de 2026. Entorno exclusivo de desarrollo con datos sintéticos. Esta entrega no valida producción ni datos reales de salud.

## Repositorio y reconciliación

Se inspeccionó el directorio original y se conservó íntegro. El clon oficial ya existía en `<directorio privado del original>`, con remoto privado `https://github.com/MarianelaP9/momapp.git`, rama `docs/fase-00` y sin cambios locales. Se creó `codex/etapa-01` desde `origin/docs/fase-00`, SHA `99e2874746bdfbd88cdc34aba7a8f6a8a1c7f37a`.

La PR documental #1 estaba abierta y no fusionada al revisar la base. La PR técnica se presenta contra `docs/fase-00` para revisión dependiente. No se modificó main, no se fusionaron PR ni se ejecutó force push.

La documentación local previa se seleccionó y conservó como antecedente anonimizado en `docs/revision-inicial/`. No se incorporó el PDF original, archivos de entorno, extracciones ni datos familiares al clon. La ampliación v1.1 registra las decisiones aprobadas por el nuevo mensaje sin aprobar la totalidad del borrador.

## Lint

`npm run lint`: código de salida 0, sin errores ni advertencias en la verificación final de código. Se utilizan ESLint 10 y plugins compatibles de Next.js, React Hooks y TypeScript. El pack de configuración previo tenía dependencias limitadas a ESLint 9; se sustituyó por reglas equivalentes de estas herramientas para evitar fijar un linter fuera de soporte o usar resolución forzada de peers.

## Comprobación de tipos

`npm run typecheck`: código 0. TypeScript estricto, sin omitir errores de compilación. `npm run build` también completó la comprobación de tipos y la generación de rutas.

## Pruebas unitarias

`npm test`: dos archivos, diez pruebas aprobadas. Comprueban capacidades independientes, revocación, ausencia de membresía, entradas no confiables, bloqueo de configuración remota y publicación de puertos limitada al proyecto local.

## Integración HTTP real

`npm run test:integration`: trece pruebas aprobadas contra Auth y PostgREST locales, con clientes autenticados normales. Incluyen alta pública rechazada, anónimos, dos familias, UUID ajenos, perfil privado, metadatos falsificados, escritura directa y autoescalamiento rechazados, FK compuestas, reintentos concurrentes, protección del último administrador, versión obsoleta, revocación y cuenta existente en un segundo grupo sin heredar capacidades.

La restauración de un fixture de revocación afecta únicamente su membresía sintética conocida; no se restauran ni modifican registros reales. La prueba de segunda familia termina revocando esa pertenencia de prueba y conserva el acceso original.

## RLS en PostgreSQL

`npm run db:test`: un archivo pgTAP, 49 comprobaciones aprobadas, resultado `PASS`. Se ejecutaron operaciones como `anon` y `authenticated`, no solo como propietario. Se comprueban lecturas permitidas y denegadas, INSERT/UPDATE/DELETE directos en cada tabla expuesta, RPC por rol, idempotencia, auditoría, versión, último administrador, revocación y referencia cruzada de grupos. El archivo usa una transacción con rollback.

La primera ejecución del runner falló al buscar la red por defecto de Supabase; se corrigió el comando con `--network-id momapp-local` y la suite pasó. No se presentó ese intento fallido como una aprobación.

## Navegación y accesibilidad

La ejecución final de `npm run test:e2e` incluyó diez pruebas aprobadas en una sola suite: ocho escenarios de flujos en Chromium, cuatro en escritorio y cuatro con emulación iPhone 13, más dos pruebas de accesibilidad. Los flujos cubren: acceso privado y salida, feed y diálogo de demo, acceso a grupo ajeno, administración sin lectura clínica, invitación/cancelación, recuperación con respuesta neutral y el ciclo completo de invitación, clave, aceptación humana, recuperación y revocación.

Se ejecutaron además dos pruebas de accesibilidad, una por vista: seis análisis de acceso, Inicio e Integrantes con axe y etiquetas WCAG A/AA hasta 2.2, sin infracciones detectadas; también foco por teclado, controles de al menos 44 px y ausencia de desbordamiento a 320 px. Estos resultados automáticos no certifican cumplimiento universal de WCAG ni reemplazan la revisión con personas.

Las capturas de [escritorio](capturas/inicio-desktop.png) y [móvil](capturas/inicio-mobile.png) contienen exclusivamente demostración. Se revisó visualmente también el acceso desde el navegador integrado.

El primer intento de navegador detectó que `Referrer-Policy: no-referrer` producía origen nulo en el envío del formulario sin hidratar. Se cambió a `same-origin` y se permitieron explícitamente solo los hosts locales en desarrollo. No se desactivó la verificación de origen ni se permitió `null` como origen de acciones. Los flujos posteriores pasaron.

## Docker y conectividad

`docker compose up -d --build` compiló e inició Next.js. El healthcheck del servicio web llegó a saludable, con publicación `127.0.0.1:3000`. La respuesta de `/api/health` fue HTTP 200 con estado `ok` y entorno `local`, comprobando el salto Next.js a Auth mediante DNS interno Docker.

`docker build -f Dockerfile -t momapp:stage01 .` completó la imagen standalone y su compilación Next.js, sin copiar `.env.local` ni `.env.demo` al contexto. El arranque temporal de esa imagen en `127.0.0.1:3001` devolvió HTTP 200; `docker inspect` confirmó usuario `node` y publicación solo en loopback. Se detuvo y retiró ese contenedor efímero, sin volúmenes montados ni despliegue remoto.

`node scripts/check-hot-reload.mjs` verificó que un cambio temporal en una pantalla se hizo visible sin reiniciar el contenedor y que su restauración volvió a responder con el texto original. La primera petición inmediata precedía al polling; el chequeo se corrigió para observar el cambio durante un plazo máximo de 30 segundos.

La alternativa con Next.js directamente en Windows y Supabase en Docker se ensayó en el puerto temporal 3002: `/api/health` devolvió HTTP 200 y estado `ok`. Después se cerró ese proceso y sus hijos. El servicio oficial de Compose conserva el puerto 3000.

`npm run db:migrate` comprobó que no quedaban migraciones por aplicar y devolvió `applied: []`. La base se había creado desde las migraciones durante el primer arranque local. No se ejecutó reset ni eliminación de volúmenes para repetir la prueba.

La verificación de red inicial detectó que Docker Desktop 29.8.0 publicaba los puertos de Supabase en todas las interfaces pese a la opción del bridge. Se detuvo antes de cargar cuentas. El inicio del proyecto ahora fija y comprueba puertos efectivos en loopback mediante un transporte local efímero, sin daemon TCP, sin montar el socket en la app y sin modificar otros proyectos.

## Comprobación con Postman

Postman CLI 1.75.0, ya instalado, ejecutó una petición real a `http://127.0.0.1:3000/api/health`. Tres aserciones aprobadas: HTTP 200, Supabase local conectado y encabezado `Cache-Control` con `no-store`. Código de salida 0. La comprobación solo usa el endpoint público de salud, sin credenciales ni registros familiares.

Repetir con:

```powershell
postman request 'http://127.0.0.1:3000/api/health' --timeout 10000 --script-post-request '@scripts/postman-health.js'
```

## Límites y decisiones pendientes

- No se probaron Safari ni Chrome en dos celulares físicos ni con una persona de baja familiaridad tecnológica. Móvil significa emulación Chromium, no Safari real.
- No se midieron los objetivos de 3 segundos en celular ni sincronización entre dos dispositivos. Realtime, PWA completa y flujos de dominio pertenecen a etapas futuras.
- No hay UI de promoción de administradores, otorgamiento médico ni selector de grupo. Las capacidades se aprovisionan solo como fixtures sintéticos para esta etapa.
- La entrega de correo y SQL no forman una transacción distribuida; un corte puede provocar más de un correo local, pero no duplica membresía ni aceptación. La UI conserva y muestra estado pendiente ante fallos.
- Consentimiento, retención, eliminación legítima, respaldo, proveedores, región, costos y política de IA siguen pendientes antes de usar datos reales.
- No hay Supabase remoto, Vercel, OpenAI, servicios pagos ni operaciones reales de cuidado. No se autoriza continuar a etapa técnica 02.

## Estructura y entregables

`app/` contiene las rutas; `components/`, la UI compartida; `features/auth` y `features/groups`, las acciones autorizadas; `features/dashboard`, la demo; `lib/`, configuración, sesión y validación; `supabase/migrations` y `supabase/tests`, el esquema y RLS; `tests/`, las suites unitarias, HTTP y navegador; `scripts/`, herramientas locales; `docs/`, requisitos, decisiones, diagrama, instalación, guía y resultados.

Los archivos creados o modificados se enumeran en [archivos de etapa 01](archivos-etapa-01.txt). Las instrucciones completas de arranque y parada están en [instalación](instalacion.md).


## Revisión del contenido que entra a Git

Se contrastaron los archivos de texto candidatos al commit con las claves locales y las claves de las cuentas sintéticas, sin imprimirlas. Se revisaron 79 archivos de texto y 21 enlaces locales, sin credenciales ni nombres familiares de la fuente detectados. Se confirmó la exclusión de `.env.local` y `.env.demo`; se conservaron 37 RF, 13 RNF y 10 CA sin filas duplicadas. `git diff --check` terminó sin errores. El listado final de archivos y el diff quedan disponibles para revisión de la PR.
