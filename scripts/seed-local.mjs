import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { existsSync,readFileSync,writeFileSync } from 'node:fs';
import pg from 'pg';

const api=new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '');
const db=new URL(process.env.LOCAL_DATABASE_URL ?? '');
if(process.env.MOMAPP_LOCAL_ONLY!=='true' || api.hostname!=='127.0.0.1' || db.hostname!=='127.0.0.1') throw new Error('Este script solo admite el entorno local.');
const admin=createClient(api.href,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const groupA='10000000-0000-4000-8000-000000000001';
const groupB='10000000-0000-4000-8000-000000000002';
const specs=[
  ['admin','Administración Bosque','admin.uno@momapp.test','20000000-0000-4000-8000-000000000001'],
  ['caregiver','Cuidador Uno','cuidador.uno@momapp.test','20000000-0000-4000-8000-000000000002'],
  ['reader','Consulta Uno','consulta.uno@momapp.test','20000000-0000-4000-8000-000000000003'],
  ['adminB','Administración Mar','admin.dos@momapp.test','20000000-0000-4000-8000-000000000004'],
  ['shared','Integrante Compartido','compartido@momapp.test','20000000-0000-4000-8000-000000000005'],
  ['outsider','Cuenta Externa','externo@momapp.test','20000000-0000-4000-8000-000000000006'],
  ['revocable','Integrante Revocable','revocable@momapp.test','20000000-0000-4000-8000-000000000007'],
];
const demo=existsSync('.env.demo')?JSON.parse(readFileSync('.env.demo','utf8')):{groups:{a:groupA,b:groupB},users:{}};
for(const [key,name,email,id] of specs) {
  const password=demo.users[key]?.password ?? `LocalA1${randomBytes(18).toString('hex')}`;
  const existing=await admin.auth.admin.getUserById(id);
  if(!existing.data.user) {
    const {error}=await admin.auth.admin.createUser({id,email,password,email_confirm:true,user_metadata:{display_name:name}});
    if(error) throw new Error(`No se pudo crear cuenta sintética ${key}: ${error.code ?? 'error'}`);
  }
  demo.users[key]={id,email,password,name};
}
const client=new pg.Client({connectionString:db.href});
await client.connect();
try {
  await client.query('begin');
  for(const user of Object.values(demo.users)) await client.query('insert into public.profiles(user_id,display_name) values($1,$2) on conflict do nothing',[user.id,user.name]);
  for(const [id,name,actor] of [[groupA,'Familia Bosque',demo.users.admin.id],[groupB,'Familia Mar',demo.users.adminB.id]]) await client.query('insert into public.care_groups(id,name,created_by) values($1,$2,$3) on conflict do nothing',[id,name,actor]);
  for(const [g,key,role,read,record] of [[groupA,'admin','group_admin',false,false],[groupA,'caregiver','member',true,true],[groupA,'reader','member',true,false],[groupA,'shared','member',true,false],[groupB,'shared','member',false,false],[groupB,'adminB','group_admin',false,false],[groupA,'revocable','member',true,true]]) {
    const user=demo.users[key];
    await client.query('insert into public.memberships(group_id,user_id,display_name,role,can_read_care,can_record_care) values($1,$2,$3,$4,$5,$6) on conflict do nothing',[g,user.id,user.name,role,read,record]);
  }
  for(const [id,g,name,actor] of [['30000000-0000-4000-8000-000000000001',groupA,'Persona de ejemplo A',demo.users.admin.id],['30000000-0000-4000-8000-000000000002',groupB,'Persona de ejemplo B',demo.users.adminB.id]]) await client.query('insert into public.recipients(id,group_id,display_name,created_by) values($1,$2,$3,$4) on conflict do nothing',[id,g,name,actor]);
  await client.query('commit');
} catch(error) { await client.query('rollback'); throw error; } finally { await client.end(); }
writeFileSync('.env.demo',JSON.stringify(demo,null,2)+'\n',{mode:0o600});
console.log('Dos grupos y siete cuentas sintéticas listos. Accesos solo en .env.demo, excluido de Git.');
