-- 20260709120000_identity_baseline / up.sql
-- Deny-by-default identity baseline (§6, §10). Idempotent.

create extension if not exists pgcrypto;

-- ---------- enums ----------
do $$ begin
  create type voice_part as enum ('soprano','alto','tenor','bass');
exception when duplicate_object then null; end $$;

-- ---------- organizations ----------
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

-- ---------- profiles (1:1 auth.users) ----------
create table if not exists profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid not null references organizations(id),
  display_name text not null,
  voice_part voice_part,
  avatar_path text,
  bio text,
  dob date not null,                       -- §6: captured at registration
  is_minor boolean not null default false, -- trigger-maintained from dob
  directory_private boolean not null default false, -- minors: forced true
  joined_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function fn_profiles_minor_flags() returns trigger
language plpgsql as $$
begin
  new.is_minor := (new.dob > (current_date - interval '18 years'));
  if new.is_minor then
    new.directory_private := true;         -- §6: private-by-default for minors
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_profiles_minor_flags on profiles;
create trigger trg_profiles_minor_flags
  before insert or update of dob, directory_private on profiles
  for each row execute function fn_profiles_minor_flags();

-- ---------- guardians (§6 minor-handling) ----------
create table if not exists guardians (
  id uuid primary key default gen_random_uuid(),
  member_user_id uuid not null references profiles(user_id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  consent_on_file boolean not null default false,
  media_release boolean not null default false, -- gates public-site/media appearance
  created_at timestamptz not null default now()
);

-- ---------- roles & permissions (§10) ----------
create table if not exists roles (
  key text primary key,
  rank int not null  -- ties allowed: member and alumni share rank 20
);

create table if not exists permissions (
  key text primary key   -- dotted verbs: events.rsvp, resources.upload, ...
);

create table if not exists role_permissions (
  role_key text not null references roles(key) on delete cascade,
  permission_key text not null references permissions(key) on delete cascade,
  primary key (role_key, permission_key)
);

create table if not exists member_roles (
  user_id uuid not null references profiles(user_id) on delete cascade,
  role_key text not null references roles(key),
  granted_by uuid references profiles(user_id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role_key)
);

-- ---------- sections ----------
create table if not exists choir_sections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  key text not null,        -- sopranos/altos/tenors/basses/alumni
  name text not null,
  unique (organization_id, key)
);

create table if not exists section_members (
  section_id uuid not null references choir_sections(id) on delete cascade,
  user_id uuid not null references profiles(user_id) on delete cascade,
  is_leader boolean not null default false,
  primary key (section_id, user_id)
);

-- ---------- helper functions (security definer, stable) ----------
create or replace function fn_role_rank(uid uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(max(r.rank), 0)
  from member_roles mr join roles r on r.key = mr.role_key
  where mr.user_id = uid
$$;

create or replace function fn_has_permission(uid uuid, perm text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from member_roles mr
    join role_permissions rp on rp.role_key = mr.role_key
    where mr.user_id = uid and rp.permission_key = perm
  )
$$;

create or replace function fn_is_member(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select fn_role_rank(uid) >= 20
$$;

-- ---------- RLS: deny-by-default on ALL tables ----------
alter table organizations   enable row level security;
alter table profiles        enable row level security;
alter table guardians       enable row level security;
alter table roles           enable row level security;
alter table permissions     enable row level security;
alter table role_permissions enable row level security;
alter table member_roles    enable row level security;
alter table choir_sections  enable row level security;
alter table section_members enable row level security;

-- Explicit policies (identity tables only; every later domain adds its own).

-- organizations: members can read their org
drop policy if exists org_select_members on organizations;
create policy org_select_members on organizations for select
  to authenticated using (fn_is_member(auth.uid()));

-- profiles: self full read; members read non-private directory entries
drop policy if exists profiles_select_self on profiles;
create policy profiles_select_self on profiles for select
  to authenticated using (user_id = auth.uid());

drop policy if exists profiles_select_directory on profiles;
create policy profiles_select_directory on profiles for select
  to authenticated using (
    fn_is_member(auth.uid()) and (not directory_private)
  );

-- profiles: self-update of own row (dob/is_minor guarded by trigger)
drop policy if exists profiles_update_self on profiles;
create policy profiles_update_self on profiles for update
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- profiles: insert own row at registration
drop policy if exists profiles_insert_self on profiles;
create policy profiles_insert_self on profiles for insert
  to authenticated with check (user_id = auth.uid());

-- guardians: self + members.manage only
drop policy if exists guardians_select_scoped on guardians;
create policy guardians_select_scoped on guardians for select
  to authenticated using (
    member_user_id = auth.uid() or fn_has_permission(auth.uid(), 'members.manage')
  );

drop policy if exists guardians_write_admin on guardians;
create policy guardians_write_admin on guardians for all
  to authenticated using (fn_has_permission(auth.uid(), 'members.manage'))
  with check (fn_has_permission(auth.uid(), 'members.manage'));

-- roles/permissions/role_permissions: readable by members (needed for UI gating)
drop policy if exists roles_select_members on roles;
create policy roles_select_members on roles for select
  to authenticated using (fn_is_member(auth.uid()));
drop policy if exists permissions_select_members on permissions;
create policy permissions_select_members on permissions for select
  to authenticated using (fn_is_member(auth.uid()));
drop policy if exists role_permissions_select_members on role_permissions;
create policy role_permissions_select_members on role_permissions for select
  to authenticated using (fn_is_member(auth.uid()));

-- member_roles: self-read; roles.manage for writes
drop policy if exists member_roles_select_self on member_roles;
create policy member_roles_select_self on member_roles for select
  to authenticated using (user_id = auth.uid());
drop policy if exists member_roles_manage on member_roles;
create policy member_roles_manage on member_roles for all
  to authenticated using (fn_has_permission(auth.uid(), 'roles.manage'))
  with check (fn_has_permission(auth.uid(), 'roles.manage'));

-- sections: members read; events.manage writes
drop policy if exists sections_select_members on choir_sections;
create policy sections_select_members on choir_sections for select
  to authenticated using (fn_is_member(auth.uid()));
drop policy if exists section_members_select_members on section_members;
create policy section_members_select_members on section_members for select
  to authenticated using (fn_is_member(auth.uid()));

-- ---------- seed: roles + permissions (§10) ----------
insert into roles (key, rank) values
  ('guest', 0), ('visitor', 10), ('member', 20), ('alumni', 20),
  ('section_leader', 30), ('officer', 40), ('director', 50),
  ('admin', 60), ('super_admin', 70)
on conflict (key) do nothing;

insert into permissions (key) values
  ('events.view'), ('events.rsvp'), ('events.manage'),
  ('feed.view'), ('feed.post'), ('feed.moderate'),
  ('resources.view'), ('resources.upload'),
  ('media.view'), ('media.upload'),
  ('members.view'), ('members.manage'),
  ('attendance.view'), ('attendance.manage'),
  ('announcements.manage'), ('analytics.view'), ('roles.manage')
on conflict (key) do nothing;

-- role → permission grants mirror packages/app/permissions MIN_RANK
insert into role_permissions (role_key, permission_key)
select r.key, p.key from roles r cross join permissions p
where (p.key in ('events.view','events.rsvp','feed.view','feed.post',
                 'resources.view','media.view','members.view') and r.rank >= 20)
   or (p.key in ('attendance.view') and r.rank >= 30)
   or (p.key in ('feed.moderate') and r.rank >= 40)
   or (p.key in ('events.manage','resources.upload','media.upload',
                 'attendance.manage','announcements.manage','analytics.view') and r.rank >= 50)
   or (p.key in ('members.manage','roles.manage') and r.rank >= 60)
on conflict do nothing;
