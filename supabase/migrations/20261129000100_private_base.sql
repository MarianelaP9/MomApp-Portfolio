begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  user_id uuid primary key references auth.users(id),
  display_name text not null check (char_length(display_name) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0)
);
create table public.care_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  timezone text not null default 'America/Santiago' check (timezone = 'America/Santiago'),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0)
);
create table public.memberships (
  group_id uuid not null references public.care_groups(id),
  user_id uuid not null references auth.users(id),
  display_name text not null check (char_length(display_name) between 1 and 80),
  role text not null check (role in ('group_admin', 'member')),
  status text not null default 'active' check (status in ('active', 'revoked')),
  can_read_care boolean not null default false,
  can_record_care boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0),
  primary key (group_id, user_id),
  check (not can_record_care or can_read_care)
);
create index memberships_user_status on public.memberships(user_id, status, group_id);
create table public.recipients (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.care_groups(id),
  display_name text not null check (char_length(display_name) between 1 and 80),
  created_by uuid not null,
  occurred_on date not null default (now() at time zone 'America/Santiago')::date,
  source text not null default 'synthetic' check (source = 'synthetic'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0),
  unique (group_id, id),
  foreign key (group_id, created_by) references public.memberships(group_id, user_id)
);
create table public.group_invitations (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.care_groups(id),
  email text not null check (email = lower(email) and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.test$'),
  display_name text not null check (char_length(display_name) between 1 and 80),
  status text not null default 'pending' check (status in ('pending','accepted','cancelled','expired')),
  delivery_state text not null default 'pending' check (delivery_state in ('pending','sent','account_exists')),
  invited_by uuid not null,
  accepted_by uuid references auth.users(id),
  expires_at timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0),
  foreign key (group_id, invited_by) references public.memberships(group_id, user_id),
  unique (group_id, id)
);
create unique index one_pending_invitation on public.group_invitations(group_id,email) where status='pending';
create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.care_groups(id),
  actor_id uuid not null,
  action text not null check (action in ('invitation.created','invitation.accepted','invitation.cancelled','membership.revoked')),
  entity_id uuid not null,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  version integer not null default 1 check (version > 0),
  foreign key (group_id, actor_id) references public.memberships(group_id,user_id)
);
create index audit_group_time on public.audit_events(group_id,created_at desc);
create table private.operation_receipts (
  group_id uuid not null references public.care_groups(id),
  actor_id uuid not null references auth.users(id),
  request_id uuid not null,
  operation text not null,
  payload jsonb not null,
  result_id uuid not null,
  created_at timestamptz not null default now(),
  primary key(group_id,actor_id,request_id)
);

create function private.active_member(g uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.memberships m where m.group_id=g and m.user_id=(select auth.uid()) and m.status='active');
$$;
create function private.group_admin(g uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.memberships m where m.group_id=g and m.user_id=(select auth.uid()) and m.status='active' and m.role='group_admin');
$$;
create function private.read_care(g uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.memberships m where m.group_id=g and m.user_id=(select auth.uid()) and m.status='active' and m.can_read_care);
$$;
create function private.confirmed_email() returns text language sql stable security definer set search_path='' as $$
  select lower(u.email) from auth.users u where u.id=(select auth.uid()) and u.email_confirmed_at is not null;
$$;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.active_member(uuid), private.group_admin(uuid), private.read_care(uuid), private.confirmed_email() to authenticated;

alter table public.profiles enable row level security;
alter table public.care_groups enable row level security;
alter table public.memberships enable row level security;
alter table public.recipients enable row level security;
alter table public.group_invitations enable row level security;
alter table public.audit_events enable row level security;
alter table private.operation_receipts enable row level security;

revoke all on public.profiles,public.care_groups,public.memberships,public.recipients,public.group_invitations,public.audit_events from anon,authenticated;
grant select on public.profiles,public.care_groups,public.memberships,public.recipients,public.group_invitations,public.audit_events to authenticated;
grant all on public.profiles,public.care_groups,public.memberships,public.recipients,public.group_invitations,public.audit_events to service_role;
create policy own_profile on public.profiles for select to authenticated using(user_id=(select auth.uid()));
create policy member_group on public.care_groups for select to authenticated using(private.active_member(id));
create policy member_directory on public.memberships for select to authenticated using(private.active_member(group_id));
create policy care_reader on public.recipients for select to authenticated using(private.read_care(group_id));
create policy invitation_reader on public.group_invitations for select to authenticated using(private.group_admin(group_id) or (status='pending' and expires_at>now() and email=(select private.confirmed_email())));
create policy admin_audit on public.audit_events for select to authenticated using(private.group_admin(group_id));
-- Direct writes remain denied, including to one's own role and to the audit log.
commit;
