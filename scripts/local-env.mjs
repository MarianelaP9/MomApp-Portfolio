import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';

if (existsSync('.env.local')) throw new Error('.env.local ya existe; se conserva sin modificar.');
const cli = path.resolve('node_modules/supabase/dist/supabase.js');
let status;
try { status=JSON.parse(execFileSync(process.execPath, [cli, 'status', '-o', 'json'], { encoding: 'utf8', stdio: ['ignore','pipe','pipe'] })); }
catch { throw new Error('No se pudo leer la configuración local. Inicia Supabase y revisa su salud; no se escribió ningún archivo.'); }
const url = status.API_URL ?? status.api_url;
if (!url || new URL(url).hostname !== '127.0.0.1') throw new Error('Se requiere Supabase local en 127.0.0.1.');
const publicKey = status.PUBLISHABLE_KEY ?? status.ANON_KEY;
const serverKey = status.SERVICE_ROLE_KEY ?? status.SECRET_KEY;
if (!publicKey || !serverKey || !status.DB_URL) throw new Error('Falta configuración local de Supabase.');
writeFileSync('.env.local', [
  `NEXT_PUBLIC_SUPABASE_URL=${url}`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${publicKey}`,
  `SUPABASE_SERVER_URL=${url}`, `SUPABASE_SERVICE_ROLE_KEY=${serverKey}`,
  `LOCAL_DATABASE_URL=${status.DB_URL}`, 'APP_ORIGIN=http://127.0.0.1:5300', 'MOMAPP_LOCAL_ONLY=true', '',
].join('\n'), { mode: 0o600, flag: 'wx' });
console.log('.env.local generado con claves exclusivamente locales. No se imprimieron valores.');
