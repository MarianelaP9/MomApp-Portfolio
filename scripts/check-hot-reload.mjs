import { readFileSync,writeFileSync } from 'node:fs';
const file='app/acceso/recuperar/page.tsx';
const original=readFileSync(file,'utf8');
const marker='Comprobación temporal de recarga local';
if(!original.includes('Recuperemos tu acceso.')) throw new Error('No se reconoce la pantalla de prueba.');
async function observe(present) {
  const deadline=Date.now()+30000;
  while(Date.now()<deadline) {
    const response=await fetch('http://127.0.0.1:5300/acceso/recuperar',{signal:AbortSignal.timeout(10000),cache:'no-store'});
    if(response.ok && (await response.text()).includes(marker)===present) return;
    await new Promise(resolve=>setTimeout(resolve,350));
  }
  throw new Error('No se observó la recompilación dentro de 30 segundos.');
}
try {
  writeFileSync(file,original.replace('Recuperemos tu acceso.',marker));
  await observe(true);
  console.log('Hot reload de Compose verificado: cambio visible sin reiniciar contenedor.');
} finally { writeFileSync(file,original); await observe(false); }
console.log('Pantalla restaurada y respuesta confirmada.');
