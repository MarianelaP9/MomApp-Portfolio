begin;
create function public.create_group_invitation(p_group uuid,p_email text,p_display_name text,p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare existing private.operation_receipts; result uuid; payload jsonb;
begin
  perform 1 from public.care_groups where id=p_group for update;
  if not private.group_admin(p_group) then raise exception 'Acceso denegado' using errcode='42501'; end if;
  if p_request is null or p_email is null or lower(trim(p_email)) !~ '^[^[:space:]@]+@[^[:space:]@]+\.test$'
    or p_display_name is null or char_length(trim(p_display_name)) not between 1 and 80 then
    raise exception 'Datos de invitación inválidos' using errcode='22023';
  end if;
  payload=jsonb_build_object('email',lower(trim(p_email)),'name',trim(p_display_name));
  select * into existing from private.operation_receipts where group_id=p_group and actor_id=auth.uid() and request_id=p_request;
  if found then
    if existing.operation<>'invite' or existing.payload<>payload then raise exception 'Clave de reintento reutilizada con otro contenido' using errcode='40001'; end if;
    return existing.result_id;
  end if;
  if exists(select 1 from public.memberships m join auth.users u on u.id=m.user_id where m.group_id=p_group and m.status='active' and lower(u.email)=lower(trim(p_email))) then
    raise exception 'La cuenta ya pertenece al grupo' using errcode='22023';
  end if;
  update public.group_invitations set status='expired',updated_at=now(),version=version+1 where group_id=p_group and email=lower(trim(p_email)) and status='pending' and expires_at<=now();
  select id into result from public.group_invitations where group_id=p_group and email=lower(trim(p_email)) and status='pending';
  if result is null then
    insert into public.group_invitations(group_id,email,display_name,invited_by) values(p_group,lower(trim(p_email)),trim(p_display_name),auth.uid()) returning id into result;
    insert into public.audit_events(group_id,actor_id,action,entity_id) values(p_group,auth.uid(),'invitation.created',result);
  end if;
  insert into private.operation_receipts values(p_group,auth.uid(),p_request,'invite',payload,result,now());
  return result;
end;
$$;

create function public.mark_invitation_delivery(p_group uuid,p_invitation uuid,p_state text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public.care_groups where id=p_group for update;
  if not private.group_admin(p_group) then raise exception 'Acceso denegado' using errcode='42501'; end if;
  if p_state not in ('sent','account_exists') then raise exception 'Estado inválido' using errcode='22023'; end if;
  update public.group_invitations set delivery_state=p_state,updated_at=now(),version=version+1 where id=p_invitation and group_id=p_group and status='pending';
  if not found then raise exception 'Invitación no disponible' using errcode='22023'; end if;
end;
$$;

create function public.pending_group_invitations()
returns table(id uuid,group_name text,expires_at timestamptz) language sql stable security definer set search_path='' as $$
  select i.id,g.name,i.expires_at from public.group_invitations i join public.care_groups g on g.id=i.group_id
  where i.email=private.confirmed_email() and i.status='pending' and i.expires_at>now() order by i.created_at;
$$;

create function public.accept_group_invitation(p_invitation uuid,p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare inv public.group_invitations; g uuid; prior private.operation_receipts;
begin
  if auth.uid() is null or p_request is null then raise exception 'Acceso denegado' using errcode='42501'; end if;
  select group_id into g from public.group_invitations where id=p_invitation and email=private.confirmed_email();
  if g is null then raise exception 'Invitación no disponible' using errcode='42501'; end if;
  perform 1 from public.care_groups where id=g for update;
  select * into inv from public.group_invitations where id=p_invitation and email=private.confirmed_email() for update;
  select * into prior from private.operation_receipts where group_id=g and actor_id=auth.uid() and request_id=p_request;
  if found then
    if prior.operation<>'accept' or prior.payload<>jsonb_build_object('invitation',p_invitation) then raise exception 'Conflicto de reintento' using errcode='40001'; end if;
    return prior.result_id;
  end if;
  if inv.status<>'pending' or inv.expires_at<=now() then raise exception 'Invitación vencida o ya utilizada' using errcode='22023'; end if;
  if not exists(select 1 from public.memberships where group_id=g and user_id=inv.invited_by and role='group_admin' and status='active') then raise exception 'La invitación requiere revisión de administración' using errcode='42501'; end if;
  if exists(select 1 from public.memberships where group_id=g and user_id=auth.uid() and status='active') then raise exception 'Ya eres integrante' using errcode='22023'; end if;
  insert into public.profiles(user_id,display_name) values(auth.uid(),inv.display_name) on conflict(user_id) do nothing;
  insert into public.memberships(group_id,user_id,display_name,role,status,can_read_care,can_record_care)
  values(g,auth.uid(),inv.display_name,'member','active',false,false)
  on conflict(group_id,user_id) do update set status='active',role='member',can_read_care=false,can_record_care=false,updated_at=now(),version=memberships.version+1;
  update public.group_invitations set status='accepted',accepted_by=auth.uid(),updated_at=now(),version=version+1 where id=inv.id;
  insert into public.audit_events(group_id,actor_id,action,entity_id) values(g,auth.uid(),'invitation.accepted',inv.id);
  insert into private.operation_receipts values(g,auth.uid(),p_request,'accept',jsonb_build_object('invitation',p_invitation),g,now());
  return g;
end;
$$;

create function public.revoke_group_member(p_group uuid,p_user uuid,p_version integer,p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare member public.memberships; prior private.operation_receipts; payload jsonb;
begin
  perform 1 from public.care_groups where id=p_group for update;
  if not private.group_admin(p_group) then raise exception 'Acceso denegado' using errcode='42501'; end if;
  if p_request is null or p_user is null or p_version is null then raise exception 'Datos inválidos' using errcode='22023'; end if;
  payload=jsonb_build_object('user',p_user,'version',p_version);
  select * into prior from private.operation_receipts where group_id=p_group and actor_id=auth.uid() and request_id=p_request;
  if found then
    if prior.operation<>'revoke' or prior.payload<>payload then raise exception 'Conflicto de reintento' using errcode='40001'; end if;
    return prior.result_id;
  end if;
  select * into member from public.memberships where group_id=p_group and user_id=p_user for update;
  if not found or member.status<>'active' then raise exception 'Integrante no disponible' using errcode='22023'; end if;
  if member.version<>p_version then raise exception 'El registro cambió; vuelve a revisar' using errcode='40001'; end if;
  if member.role='group_admin' and not exists(select 1 from public.memberships where group_id=p_group and user_id<>p_user and role='group_admin' and status='active') then
    raise exception 'No se puede revocar al último administrador activo' using errcode='23514';
  end if;
  update public.memberships set status='revoked',can_read_care=false,can_record_care=false,version=version+1,updated_at=now() where group_id=p_group and user_id=p_user;
  update public.group_invitations set status='cancelled',version=version+1,updated_at=now() where group_id=p_group and invited_by=p_user and status='pending';
  insert into public.audit_events(group_id,actor_id,action,entity_id) values(p_group,auth.uid(),'membership.revoked',p_user);
  insert into private.operation_receipts values(p_group,auth.uid(),p_request,'revoke',payload,p_user,now());
  return p_user;
end;
$$;

create function public.cancel_group_invitation(p_group uuid,p_invitation uuid,p_request uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare prior private.operation_receipts;
begin
  perform 1 from public.care_groups where id=p_group for update;
  if not private.group_admin(p_group) then raise exception 'Acceso denegado' using errcode='42501'; end if;
  if p_request is null then raise exception 'Datos inválidos' using errcode='22023'; end if;
  select * into prior from private.operation_receipts where group_id=p_group and actor_id=auth.uid() and request_id=p_request;
  if found then
    if prior.operation<>'cancel' or prior.payload<>jsonb_build_object('invitation',p_invitation) then raise exception 'Conflicto de reintento' using errcode='40001'; end if;
    return prior.result_id;
  end if;
  update public.group_invitations set status='cancelled',updated_at=now(),version=version+1 where group_id=p_group and id=p_invitation and status='pending';
  if not found then raise exception 'Invitación no disponible' using errcode='22023'; end if;
  insert into public.audit_events(group_id,actor_id,action,entity_id) values(p_group,auth.uid(),'invitation.cancelled',p_invitation);
  insert into private.operation_receipts values(p_group,auth.uid(),p_request,'cancel',jsonb_build_object('invitation',p_invitation),p_invitation,now());
  return p_invitation;
end;
$$;

revoke all on function public.create_group_invitation(uuid,text,text,uuid),public.mark_invitation_delivery(uuid,uuid,text),public.pending_group_invitations(),public.accept_group_invitation(uuid,uuid),public.revoke_group_member(uuid,uuid,integer,uuid),public.cancel_group_invitation(uuid,uuid,uuid) from public,anon;
grant execute on function public.create_group_invitation(uuid,text,text,uuid),public.mark_invitation_delivery(uuid,uuid,text),public.pending_group_invitations(),public.accept_group_invitation(uuid,uuid),public.revoke_group_member(uuid,uuid,integer,uuid),public.cancel_group_invitation(uuid,uuid,uuid) to authenticated;
commit;
