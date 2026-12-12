import { before,after,test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
const demo=JSON.parse(readFileSync('.env.demo','utf8'));
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(url).hostname,'127.0.0.1');
assert.equal(process.env.MOMAPP_LOCAL_ONLY,'true');
const publicKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const clients={};
let db;
before(async()=>{
  for(const [name,user] of Object.entries(demo.users)) {
    const client=createClient(url,publicKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {error}=await client.auth.signInWithPassword({email:user.email,password:user.password});
    assert.equal(error,null,`login sintético ${name}`); clients[name]=client;
  }
  db=new pg.Client({connectionString:process.env.LOCAL_DATABASE_URL}); await db.connect();
});
after(async()=>{ for(const client of Object.values(clients)) await client.auth.signOut({scope:'local'}); await db?.end(); });
test('alta pública rechazada por Auth real',async()=>{
  const client=createClient(url,publicKey,{auth:{persistSession:false}});
  const {data,error}=await client.auth.signUp({email:`public-${randomUUID()}@momapp.test`,password:`LocalA1${randomUUID()}`});
  assert.ok(error); assert.equal(data.session,null);
});
test('anónimo no lee ni escribe ninguna tabla expuesta',async()=>{
  const client=createClient(url,publicKey,{auth:{persistSession:false}});
  for(const table of ['profiles','care_groups','memberships','recipients','group_invitations','audit_events']) {
    assert.ok((await client.from(table).select('*')).error,table);
    assert.ok((await client.from(table).insert({})).error,table);
  }
});
test('familias aisladas incluso cambiando identificadores',async()=>{
  const a=await clients.caregiver.from('recipients').select('group_id,display_name');
  assert.equal(a.error,null); assert.deepEqual(a.data.map(row=>row.group_id),[demo.groups.a]);
  const b=await clients.caregiver.from('recipients').select('*').eq('group_id',demo.groups.b);
  assert.deepEqual(b.data,[]);
  const groups=await clients.adminB.from('care_groups').select('id'); assert.deepEqual(groups.data.map(row=>row.id),[demo.groups.b]);
});
test('administración familiar no concede lectura de cuidado',async()=>{
  const result=await clients.admin.from('recipients').select('*'); assert.equal(result.error,null); assert.deepEqual(result.data,[]);
});
test('misma cuenta tiene permisos diferentes en cada familia',async()=>{
  const rows=await clients.shared.from('memberships').select('group_id,can_read_care,can_record_care').eq('user_id',demo.users.shared.id);
  assert.equal(rows.data.length,2); assert.equal(rows.data.find(row=>row.group_id===demo.groups.a).can_read_care,true); assert.equal(rows.data.find(row=>row.group_id===demo.groups.b).can_read_care,false);
  const data=await clients.shared.from('recipients').select('group_id'); assert.deepEqual(data.data.map(row=>row.group_id),[demo.groups.a]);
});
test('directorio no revela perfiles privados ni correo ajeno',async()=>{
  const directory=await clients.caregiver.from('memberships').select('*').eq('group_id',demo.groups.a); assert.ok(directory.data.length>=3); assert.ok(directory.data.every(row=>!('email' in row)));
  const profiles=await clients.caregiver.from('profiles').select('*'); assert.equal(profiles.data.length,1); assert.equal(profiles.data[0].user_id,demo.users.caregiver.id);
});
test('cuenta sin membresía no accede; metadatos no elevan privilegios',async()=>{
  const {error}=await clients.outsider.auth.updateUser({data:{role:'group_admin',group_id:demo.groups.a,can_read_care:true}}); assert.equal(error,null);
  for(const table of ['care_groups','memberships','recipients','audit_events']) assert.deepEqual((await clients.outsider.from(table).select('*')).data,[]);
});
test('actualización de rol, capacidades, autor o auditoría rechazada',async()=>{
  assert.ok((await clients.caregiver.from('memberships').update({role:'group_admin',can_read_care:true}).eq('user_id',demo.users.caregiver.id)).error);
  assert.ok((await clients.admin.from('memberships').update({can_read_care:true}).eq('user_id',demo.users.admin.id)).error);
  for(const client of [clients.admin,clients.caregiver]) assert.ok((await client.from('audit_events').delete().eq('group_id',demo.groups.a)).error);
  const other=await clients.admin.rpc('create_group_invitation',{p_group:demo.groups.b,p_email:'denied@momapp.test',p_display_name:'Denied',p_request:randomUUID()}); assert.equal(other.error.code,'42501');
});
test('FK de grupo rechaza referencias a integrantes de otra familia',async()=>{
  await assert.rejects(db.query('insert into public.recipients(group_id,display_name,created_by) values($1,$2,$3)',[demo.groups.b,'Prueba de referencia cruzada',demo.users.caregiver.id]),{code:'23503'});
});
test('invitación concurrente es transaccional, idempotente y auditable',async()=>{
  const address=`retry-${randomUUID()}@momapp.test`,request=randomUUID();
  const payload={p_group:demo.groups.a,p_email:address,p_display_name:'Invitación de prueba',p_request:request};
  const [first,second]=await Promise.all([clients.admin.rpc('create_group_invitation',payload),clients.admin.rpc('create_group_invitation',payload)]);
  assert.equal(first.error,null); assert.equal(second.error,null); assert.equal(first.data,second.data);
  const audit=await clients.admin.from('audit_events').select('id').eq('entity_id',first.data).eq('action','invitation.created'); assert.equal(audit.data.length,1);
  const changed=await clients.admin.rpc('create_group_invitation',{...payload,p_email:`other-${randomUUID()}@momapp.test`}); assert.equal(changed.error.code,'40001');
  const denied=await clients.outsider.rpc('accept_group_invitation',{p_invitation:first.data,p_request:randomUUID()}); assert.equal(denied.error.code,'42501');
  const cancelled=await clients.admin.rpc('cancel_group_invitation',{p_group:demo.groups.a,p_invitation:first.data,p_request:randomUUID()}); assert.equal(cancelled.error,null);
});
test('último administrador y versión obsoleta están protegidos',async()=>{
  const last=await clients.admin.rpc('revoke_group_member',{p_group:demo.groups.a,p_user:demo.users.admin.id,p_version:1,p_request:randomUUID()}); assert.equal(last.error.code,'23514');
  const stale=await clients.admin.rpc('revoke_group_member',{p_group:demo.groups.a,p_user:demo.users.revocable.id,p_version:999,p_request:randomUUID()}); assert.equal(stale.error.code,'40001');
});
test('revocación bloquea JWT vigente y conserva la membresía de otra familia',async()=>{
  // Dedicated synthetic account; restore its exact prior access after this check.
  const previous=(await db.query('select * from public.memberships where group_id=$1 and user_id=$2',[demo.groups.a,demo.users.shared.id])).rows[0];
  try {
    const result=await clients.admin.rpc('revoke_group_member',{p_group:demo.groups.a,p_user:demo.users.shared.id,p_version:previous.version,p_request:randomUUID()}); assert.equal(result.error,null);
    assert.deepEqual((await clients.shared.from('recipients').select('*').eq('group_id',demo.groups.a)).data,[]);
    assert.deepEqual((await clients.shared.from('care_groups').select('id')).data.map(row=>row.id),[demo.groups.b]);
  } finally {
    await db.query('update public.memberships set status=$3,can_read_care=$4,can_record_care=$5,version=$6,updated_at=$7 where group_id=$1 and user_id=$2',[demo.groups.a,demo.users.shared.id,previous.status,previous.can_read_care,previous.can_record_care,previous.version,previous.updated_at]);
  }
});

test('cuenta existente acepta otro grupo sin heredar permisos de cuidado',async()=>{
  const admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const provider=await admin.auth.admin.inviteUserByEmail(demo.users.reader.email,{redirectTo:'http://127.0.0.1:5300/auth/confirm'});
  assert.ok(['email_exists','user_already_exists'].includes(provider.error?.code),'Auth identifica la cuenta existente sin crear una segunda cuenta');
  const invitation=await clients.adminB.rpc('create_group_invitation',{p_group:demo.groups.b,p_email:demo.users.reader.email,p_display_name:'Consulta en segundo grupo',p_request:randomUUID()});
  assert.equal(invitation.error,null);
  try {
    const request=randomUUID();
    const accepted=await clients.reader.rpc('accept_group_invitation',{p_invitation:invitation.data,p_request:request}); assert.equal(accepted.error,null);
    const repeated=await clients.reader.rpc('accept_group_invitation',{p_invitation:invitation.data,p_request:request}); assert.equal(repeated.error,null); assert.equal(repeated.data,accepted.data);
    const rows=await clients.reader.from('memberships').select('group_id,can_read_care,can_record_care').eq('user_id',demo.users.reader.id).eq('status','active');
    assert.equal(rows.data.find(row=>row.group_id===demo.groups.a).can_read_care,true);
    assert.equal(rows.data.find(row=>row.group_id===demo.groups.b).can_read_care,false);
    assert.equal(rows.data.find(row=>row.group_id===demo.groups.b).can_record_care,false);
    assert.deepEqual((await clients.reader.from('recipients').select('group_id')).data.map(row=>row.group_id),[demo.groups.a]);
  } finally {
    const row=await clients.adminB.from('memberships').select('status,version').eq('group_id',demo.groups.b).eq('user_id',demo.users.reader.id).maybeSingle();
    if(row.data?.status==='active') assert.equal((await clients.adminB.rpc('revoke_group_member',{p_group:demo.groups.b,p_user:demo.users.reader.id,p_version:row.data.version,p_request:randomUUID()})).error,null);
    const pending=await clients.adminB.from('group_invitations').select('status').eq('id',invitation.data).maybeSingle();
    if(pending.data?.status==='pending') await clients.adminB.rpc('cancel_group_invitation',{p_group:demo.groups.b,p_invitation:invitation.data,p_request:randomUUID()});
  }
});
