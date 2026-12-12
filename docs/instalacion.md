# Instalación local de MomApp en Windows

## Requisitos y repositorio

Docker Desktop con motor Linux operativo, Git y Node.js 24 LTS compatible. Se verificó Node 24.11.1, npm 11.6.2 y Docker Engine 29.8.0. No reinstalar herramientas que ya funcionen. El lockfile fija las dependencias; los Dockerfiles fijan una versión de Node equivalente al anfitrión probado.

Repositorio público independiente: `https://github.com/MarianelaP9/MomApp-Portfolio`. El original privado no se modifica. Supabase, red y volúmenes de esta edición pertenecen exclusivamente a `momapp-portfolio`.

## Primer arranque

Ejecutar en PowerShell desde el clon oficial:

```powershell
Set-Location 'C:\ruta\MomApp-Portfolio'
npm ci
npm run db:start
npm run local:env
npm run local:seed
docker compose up -d --build
docker compose ps
```

`db:start` comprueba o crea una red exclusiva limitada a loopback y verifica las direcciones efectivas antes de cargar datos. Linux usa la red nativa de Docker; Windows añade el transporte named pipe para Docker Desktop. Si ya existe un entorno con puertos incompatibles, resolverlo sin detener ni modificar proyectos ajenos. No iniciar otra instancia desde el directorio original.

`local:env` toma la configuración de la instancia local, valida la dirección y escribe `.env.local` sin mostrar claves. Si el archivo existe, termina con aviso y lo conserva. No introducir URLs ni claves de Supabase remoto. `.env.example` contiene nombres y finalidad de variables, sin credenciales.

`local:seed` crea dos familias y siete cuentas ficticias con claves aleatorias locales. Guarda los accesos en `.env.demo`, ignorado por Git. No imprime las claves y no reinicia contraseñas ni membresías existentes en sucesivas ejecuciones. Para consultar un acceso de prueba, abrir ese archivo localmente sin compartirlo en capturas, chats, commits o PR.

El primer arranque descarga las imágenes o dependencias que no estén disponibles. Un error de descarga no equivale a una migración aplicada. Revisar el código de salida y el estado antes de reintentar.

## Direcciones y conectividad

| Servicio | En Windows | Desde Next.js en Docker |
| --- | --- | --- |
| MomApp | `http://127.0.0.1:5300` | Aplicación en puerto interno 3000 |
| Supabase API/Auth | `http://127.0.0.1:55321` | `http://supabase_kong_momapp-portfolio:8000` |
| PostgreSQL | Loopback, puerto 55322 | Acceso por API/RPC; no conexión directa desde Next.js |
| Studio | `http://127.0.0.1:55323` | Solo administración local desde navegador |
| Mailpit | `http://127.0.0.1:55324` | Auth entrega correos dentro de su stack |

No usar localhost para apuntar desde el contenedor a Windows. Compose configura `SUPABASE_SERVER_URL` con el DNS interno de Supabase y conserva la URL pública de loopback para el navegador. No duplica PostgreSQL, Auth, Studio ni Mailpit.

El endpoint `/api/health` devuelve 200 solo si Next.js puede consultar Auth local; no publica claves ni registros. Devuelve 503 si falta configuración o la dependencia no responde.

Comprobar publicación efectiva:

```powershell
docker ps --filter 'name=supabase_' --format '{{.Names}} {{.Ports}}'
docker compose ps
```

Los puertos publicados de MomApp y Supabase deben comenzar con `127.0.0.1:`; no debe aparecer `0.0.0.0` ni `::`. El script de inicio detiene su propia instancia conservando persistencia si detecta una publicación no local. No se configura daemon TCP 2375 ni se monta el socket Docker en la aplicación. No se modifican contenedores de otros proyectos.

## Arranques posteriores y parada

```powershell
npm run db:start
docker compose up -d
```

Parar sin eliminar datos ni volúmenes:

```powershell
docker compose down
npm run db:stop
```

No ejecutar `docker compose down -v`, `supabase db reset`, `docker system prune` ni eliminación de volúmenes. Las migraciones nuevas se aplican con `npm run db:migrate`, previa revisión. Para limpiar únicamente cachés de Next.js o reinstalar dependencias, distinguirlas de la persistencia de Supabase.

## Alternativa con Next.js directamente en Windows

Después de iniciar Supabase y generar `.env.local`, detener únicamente el servicio web de Compose y ejecutar:

```powershell
docker compose stop web
npm run dev -- --port 5300
```

El archivo local usa `SUPABASE_SERVER_URL=http://127.0.0.1:55321`, adecuado para Windows. `Ctrl+C` detiene ese servidor; Supabase continúa en Docker. Para volver a Compose, detener el servidor Windows y ejecutar `docker compose up -d`. No mantener ambos sobre el puerto 5300.

## Hot reload y dependencias

El código se monta desde el clon, con volúmenes separados para `node_modules` Linux y `.next`. Compose usa Webpack y polling para cambios desde Windows. Si cambian `package.json` o el lockfile, actualizar el volumen de dependencias sin eliminar datos:

```powershell
docker compose stop web
docker compose build web
docker compose run --rm --no-deps web npm ci
docker compose up -d web
```

## Calidad

```powershell
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run db:test
npm run build
npx playwright install chromium
npm run test:e2e
```

Integración requiere Supabase local y las cuentas de `.env.demo`. Navegador requiere además la aplicación disponible en 3000. pgTAP corre en una transacción con rollback y usa identidades sintéticas propias. Los flujos de navegador generan invitaciones y cuentas `.test`; la cuenta creada en el flujo completo termina revocada. No ejecutar estas suites contra otro entorno.

`Dockerfile` proporciona una imagen standalone para futura ejecución; compilarla no despliega nada:

```powershell
docker build -f Dockerfile -t momapp:stage01 .
```

El uso de producción, HTTPS remoto, región, respaldo y secretos externos requiere revisión aparte. No subir `.env.local`, `.env.demo`, volcados, logs, sesiones de navegador ni archivos del directorio original con información familiar.
