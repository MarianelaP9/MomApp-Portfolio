import http from 'node:http';
import net from 'node:net';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

// Supabase CLI owns the stack. This ephemeral local transport only makes the
// published address explicit, because Docker Desktop may ignore bridge defaults.
// No TCP listener, daemon setting, container socket mount or credential file.
export function restrictBindings(config, containerName) {
  const project=config.Labels?.['com.supabase.cli.project'];
  if(project!=='momapp-portfolio' || !/^supabase_[a-z0-9_]+_momapp-portfolio$/.test(containerName)) throw new Error('Creación fuera del proyecto local rechazada.');
  for(const bindings of Object.values(config.HostConfig?.PortBindings ?? {})) {
    for(const binding of bindings ?? []) binding.HostIp='127.0.0.1';
  }
  return config;
}

// Supabase initializes schema in transient containers without published ports or project labels.
// Forward those unchanged; every port-publishing create still requires the exact project identity.
export function prepareCreate(config, containerName) {
  if(config.HostConfig?.PublishAllPorts) throw new Error('Publicación dinámica de puertos rechazada.');
  const published=Object.values(config.HostConfig?.PortBindings ?? {}).some(bindings=>bindings?.length);
  return published ? restrictBindings(config,containerName) : config;
}

export async function withLoopbackDocker(run) {
  const endpoint=JSON.parse(execFileSync('docker',['context','inspect','--format','{{json .Endpoints.docker.Host}}'],{encoding:'utf8'}));
  const upstreamPath=endpoint.startsWith('npipe:') ? endpoint.replace(/^npipe:\/\//,'').replaceAll('/','\\') : endpoint.startsWith('unix://') ? endpoint.slice(7) : null;
  if(!upstreamPath) throw new Error('Solo se admite Docker local por named pipe o socket Unix.');
  const pipeName=`momapp-loopback-${randomUUID()}`;
  const localPath=process.platform==='win32'?`\\\\.\\pipe\\${pipeName}`:`/tmp/${pipeName}.sock`;
  const sockets=new Set();
  const server=http.createServer(async (request,response)=>{
    try {
      const isCreate=request.method==='POST' && /\/containers\/create(?:\?|$)/.test(request.url ?? '');
      let body;
      if(isCreate) {
        const chunks=[]; let length=0;
        for await(const chunk of request) { length+=chunk.length; if(length>2*1024*1024) throw new Error('Solicitud demasiado grande.'); chunks.push(chunk); }
        const url=new URL(request.url,'http://docker.local');
        body=Buffer.from(JSON.stringify(prepareCreate(JSON.parse(Buffer.concat(chunks).toString()),url.searchParams.get('name') ?? '')));
      }
      const headers={...request.headers};
      if(body) { headers['content-length']=String(body.length); delete headers['transfer-encoding']; }
      const upstream=http.request({socketPath:upstreamPath,path:request.url,method:request.method,headers},res=>{
        response.writeHead(res.statusCode ?? 502,res.headers); res.pipe(response);
      });
      upstream.on('error',()=>{ if(!response.headersSent) response.writeHead(502); response.end('Docker local no disponible'); });
      if(body) upstream.end(body); else request.pipe(upstream);
    } catch { response.writeHead(403); response.end('Solicitud local rechazada'); }
  });
  server.on('connection',socket=>{ sockets.add(socket); socket.on('close',()=>sockets.delete(socket)); });
  server.on('upgrade',(request,socket,head)=>{
    const upstream=net.createConnection(upstreamPath,()=>{
      const headers=Object.entries(request.headers).map(([k,v])=>`${k}: ${Array.isArray(v)?v.join(', '):v}`).join('\r\n');
      upstream.write(`${request.method} ${request.url} HTTP/${request.httpVersion}\r\n${headers}\r\n\r\n`);
      if(head.length) upstream.write(head);
      socket.pipe(upstream); upstream.pipe(socket);
    });
    upstream.on('error',()=>socket.destroy()); socket.on('error',()=>upstream.destroy());
    socket.on('close',()=>upstream.destroy());
  });
  await new Promise((resolve,reject)=>{ server.once('error',reject); server.listen({path:localPath,readableAll:false,writableAll:false},resolve); });
  try {
    return await run({ ...process.env, DOCKER_HOST:process.platform==='win32'?`npipe:////./pipe/${pipeName}`:`unix://${localPath}`, SUPABASE_TELEMETRY_DISABLED:'1' });
  } finally {
    for(const socket of sockets) socket.destroy();
    await new Promise(resolve=>server.close(resolve));
  }
}
