begin;
create extension if not exists pgtap with schema extensions;
select no_plan();
insert into auth.users(id,email,email_confirmed_at) values
('90000000-0000-4000-8000-000000000001','sql.admin@momapp.test',now()),
('90000000-0000-4000-8000-000000000002','sql.member@momapp.test',now()),
('90000000-0000-4000-8000-000000000003','sql.other@momapp.test',now());
insert into public.profiles(user_id,display_name) values
('90000000-0000-4000-8000-000000000001','SQL Admin'),('90000000-0000-4000-8000-000000000002','SQL Member');
insert into public.care_groups(id,name,created_by) values
('91000000-0000-4000-8000-000000000001','Grupo SQL A','90000000-0000-4000-8000-000000000001'),
('91000000-0000-4000-8000-000000000002','Grupo SQL B','90000000-0000-4000-8000-000000000003');
insert into public.memberships(group_id,user_id,display_name,role,can_read_care) values
('91000000-0000-4000-8000-000000000001','90000000-0000-4000-8000-000000000001','SQL Admin','group_admin',false),
('91000000-0000-4000-8000-000000000001','90000000-0000-4000-8000-000000000002','SQL Member','member',true),
('91000000-0000-4000-8000-000000000002','90000000-0000-4000-8000-000000000003','SQL Other','group_admin',true);
insert into public.recipients(group_id,display_name,created_by) values
('91000000-0000-4000-8000-000000000001','Demo SQL A','90000000-0000-4000-8000-000000000001'),
('91000000-0000-4000-8000-000000000002','Demo SQL B','90000000-0000-4000-8000-000000000003');
select throws_ok($$insert into public.recipients(group_id,display_name,created_by) values('91000000-0000-4000-8000-000000000002','Cross group','90000000-0000-4000-8000-000000000001')$$,'23503',null,'FK impide autor de otro grupo aun con privilegios');

set local role anon;
select throws_ok(format('select * from public.%I',t),'42501',null,'anon no lee '||t) from unnest(array['profiles','care_groups','memberships','recipients','group_invitations','audit_events']) t;
select throws_ok($$select public.pending_group_invitations()$$,'42501',null,'anon no ejecuta herramientas');

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"90000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
select is((select count(*) from public.profiles),1::bigint,'solo perfil propio, sin correos de otras cuentas');
select is((select count(*) from public.care_groups),1::bigint,'solo grupo propio');
select is((select count(*) from public.memberships),2::bigint,'nombres visibles del grupo');
select is((select count(*) from public.recipients),1::bigint,'cuidador lee persona de su grupo');
select is((select count(*) from public.recipients where group_id='91000000-0000-4000-8000-000000000002'),0::bigint,'ID de otro grupo no permite lectura');
select is((select count(*) from public.group_invitations),0::bigint,'integrante no enumera invitaciones ajenas');
select is((select count(*) from public.audit_events),0::bigint,'integrante no enumera auditoría administrativa');
select throws_ok(format('insert into public.%I default values',t),'42501',null,'inserción directa denegada: '||t) from unnest(array['profiles','care_groups','memberships','recipients','group_invitations','audit_events']) t;
select throws_ok(format('update public.%I set version=999',t),'42501',null,'actualización directa denegada: '||t) from unnest(array['profiles','care_groups','memberships','recipients','group_invitations','audit_events']) t;
select throws_ok(format('delete from public.%I',t),'42501',null,'borrado directo denegado: '||t) from unnest(array['profiles','care_groups','memberships','recipients','group_invitations','audit_events']) t;
select throws_ok($$update public.memberships set role='group_admin',can_record_care=true where user_id='90000000-0000-4000-8000-000000000002'$$,'42501',null,'autoescalamiento rechazado');
select throws_ok($$select public.create_group_invitation('91000000-0000-4000-8000-000000000001','new@momapp.test','Demo','92000000-0000-4000-8000-000000000001')$$,'42501',null,'cuidador no invita');

select set_config('request.jwt.claims','{"sub":"90000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select is((select count(*) from public.recipients),0::bigint,'administrar no da acceso de cuidado');
select lives_ok($$select public.create_group_invitation('91000000-0000-4000-8000-000000000001','new@momapp.test','Demo','92000000-0000-4000-8000-000000000001')$$,'administrador crea invitación');
select lives_ok($$select public.create_group_invitation('91000000-0000-4000-8000-000000000001','new@momapp.test','Demo','92000000-0000-4000-8000-000000000001')$$,'reintento idéntico permitido');
select is((select count(*) from public.group_invitations),1::bigint,'sin invitación duplicada');
select is((select count(*) from public.audit_events),1::bigint,'sin auditoría duplicada');
select throws_ok($$select public.create_group_invitation('91000000-0000-4000-8000-000000000001','other@momapp.test','Demo','92000000-0000-4000-8000-000000000001')$$,'40001',null,'clave con otro contenido produce conflicto');
select throws_ok($$select public.create_group_invitation('91000000-0000-4000-8000-000000000002','new@momapp.test','Demo','92000000-0000-4000-8000-000000000002')$$,'42501',null,'administrador no administra otra familia');
select throws_ok($$select public.revoke_group_member('91000000-0000-4000-8000-000000000001','90000000-0000-4000-8000-000000000001',1,'92000000-0000-4000-8000-000000000003')$$,'23514',null,'último administrador protegido');
select throws_ok($$select public.revoke_group_member('91000000-0000-4000-8000-000000000001','90000000-0000-4000-8000-000000000002',99,'92000000-0000-4000-8000-000000000004')$$,'40001',null,'versión obsoleta rechazada');
select lives_ok($$select public.revoke_group_member('91000000-0000-4000-8000-000000000001','90000000-0000-4000-8000-000000000002',1,'92000000-0000-4000-8000-000000000005')$$,'revocación autorizada');
select lives_ok($$select public.revoke_group_member('91000000-0000-4000-8000-000000000001','90000000-0000-4000-8000-000000000002',1,'92000000-0000-4000-8000-000000000005')$$,'revocación idempotente');
select set_config('request.jwt.claims','{"sub":"90000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
select is((select count(*) from public.care_groups),0::bigint,'JWT vigente no evita revocación');
select is((select count(*) from public.recipients),0::bigint,'revocado pierde datos de cuidado');
select is((select count(*) from public.memberships),0::bigint,'revocado pierde directorio');
reset role;
select * from finish();
rollback;
