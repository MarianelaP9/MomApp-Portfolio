import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { withLoopbackDocker } from './docker-loopback.mjs';
import path from 'node:path';
const cli = path.resolve('node_modules/supabase/dist/supabase.js');
const action = process.argv[2];
if (!['start','stop'].includes(action)) throw new Error('Usar start o stop.');
if (action === 'start') {
  const network='momapp-portfolio';
  let options;
  try { options=JSON.parse(execFileSync('docker',['network','inspect',network],{encoding:'utf8',stdio:['ignore','pipe','pipe']}))[0].Options; }
  catch { execFileSync('docker',['network','create','-o','com.docker.network.bridge.host_binding_ipv4=127.0.0.1',network],{stdio:'pipe'}); options={'com.docker.network.bridge.host_binding_ipv4':'127.0.0.1'}; }
  if (options['com.docker.network.bridge.host_binding_ipv4']!=='127.0.0.1') throw new Error('La red existente no restringe los puertos a loopback. No se modificó.');
  console.log('Iniciando Supabase local en red de desarrollo con puertos restringidos...');
  try {
    const start=env=>promisify(execFile)(process.execPath,[cli,'start','--network-id',network],{env,maxBuffer:32*1024*1024,timeout:10*60*1000});
    // Linux Docker honors the dedicated bridge's loopback binding. Docker Desktop
    // additionally uses the original named-pipe transport. Verify both before seeding.
    if(process.platform==='win32') await withLoopbackDocker(start);
    else await start({...process.env,SUPABASE_TELEMETRY_DISABLED:'1'});
  } catch (error) {
    // Keep status output with API keys out of logs. Startup diagnostics contain no account records.
    const diagnostic=String(error.stderr ?? '').replace(/eyJ[A-Za-z0-9_.-]+/g,'[redactado]').replace(/sb_(secret|publishable)_[A-Za-z0-9_-]+/g,'[redactado]');
    console.error(diagnostic.slice(-6000)); process.exit(1);
  }
  const ids=execFileSync('docker',['ps','-q','--filter','name=supabase_','--filter','label=com.supabase.cli.project=momapp-portfolio'],{encoding:'utf8'}).trim().split(/\s+/).filter(Boolean);
  if (!ids.length) throw new Error('No se encontraron servicios propios para verificar.');
  const containers=JSON.parse(execFileSync('docker',['inspect',...ids],{encoding:'utf8'}));
  for(const container of containers) {
    for(const bindings of Object.values(container.NetworkSettings.Ports ?? {})) for(const binding of bindings ?? []) {
      if(!['127.0.0.1','::1'].includes(binding.HostIp)) {
        execFileSync(process.execPath,[cli,'stop'],{stdio:'pipe',maxBuffer:8*1024*1024});
        throw new Error(`Puerto sin restricción local en ${container.Name}. Instancia detenida con persistencia conservada.`);
      }
    }
  }
  console.log('Supabase iniciado. Puertos publicados verificados en loopback.');
} else {
  execFileSync(process.execPath,[cli,'stop'],{stdio:'pipe',maxBuffer:8*1024*1024});
  console.log('Supabase detenido con persistencia conservada.');
}
