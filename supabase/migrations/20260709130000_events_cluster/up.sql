-- 20260709130000_events_cluster / up.sql
-- Events domain: events, rsvps, attendance, event_resources (§10). Idempotent.
-- Depends on: 20260709120000_identity_baseline (organizations, profiles,
-- fn_is_member, fn_has_permission).

-- ---------- events ----------
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text,
  venue_map_url text,
  dress_code text,
  arrival_notes text,
  required_music text,
  director_notes text,
  event_type text not null
    check (event_type in ('performance','rehearsal','service','social','other')),
  is_public boolean not null default false, -- public events may surface on www (via server-side keys, never anon RLS)
  created_by uuid references profiles(user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function fn_events_touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_events_touch_updated_at on events;
create trigger trg_events_touch_updated_at
  before update on events
  for each row execute function fn_events_touch_updated_at();

-- ---------- rsvps ----------
create table if not exists rsvps (
  event_id uuid not null references events(id) on delete cascade,
  user_id uuid not null references profiles(user_id) on delete cascade,
  status text not null check (status in ('going','maybe','declined')),
  responded_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- ---------- attendance ----------
create table if not exists attendance (
  event_id uuid not null references events(id) on delete cascade,
  user_id uuid not null references profiles(user_id) on delete cascade,
  checked_in_at timestamptz not null default now(),
  method text not null check (method in ('qr','manual')),
  recorded_by uuid references profiles(user_id),
  primary key (event_id, user_id)
);

-- ---------- event_resources ----------
create table if not exists event_resources (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  kind text not null check (kind in ('attachment','link','song')),
  title text not null,
  url_or_path text not null,
  sort int not null default 0
);

-- ---------- indexes ----------
create index if not exists idx_events_org_starts_at on events (organization_id, starts_at desc);
create index if not exists idx_rsvps_user on rsvps (user_id);
create index if not exists idx_attendance_user on attendance (user_id);
create index if not exists idx_event_resources_event on event_resources (event_id, sort);

-- ---------- RLS: deny-by-default on ALL tables ----------
alter table events          enable row level security;
alter table rsvps           enable row level security;
alter table attendance      enable row level security;
alter table event_resources enable row level security;

-- events: members read all; is_public rows readable by any AUTHENTICATED user
-- (still nothing for anon — no `to anon` policy exists).
drop policy if exists events_select_scoped on events;
create policy events_select_scoped on events for select
  to authenticated using (fn_is_member(auth.uid()) or is_public);

drop policy if exists events_manage_all on events;
create policy events_manage_all on events for all
  to authenticated using (fn_has_permission(auth.uid(), 'events.manage'))
  with check (fn_has_permission(auth.uid(), 'events.manage'));

-- rsvps: own row read; events.manage reads all (aggregate counts handled by a
-- later security-definer fn — tracked in migration-plan). Insert/update OWN
-- row only, gated on events.rsvp.
drop policy if exists rsvps_select_own on rsvps;
create policy rsvps_select_own on rsvps for select
  to authenticated using (user_id = auth.uid());

drop policy if exists rsvps_select_manage on rsvps;
create policy rsvps_select_manage on rsvps for select
  to authenticated using (fn_has_permission(auth.uid(), 'events.manage'));

drop policy if exists rsvps_insert_own on rsvps;
create policy rsvps_insert_own on rsvps for insert
  to authenticated with check (
    user_id = auth.uid() and fn_has_permission(auth.uid(), 'events.rsvp')
  );

drop policy if exists rsvps_update_own on rsvps;
create policy rsvps_update_own on rsvps for update
  to authenticated
  using (user_id = auth.uid() and fn_has_permission(auth.uid(), 'events.rsvp'))
  with check (user_id = auth.uid() and fn_has_permission(auth.uid(), 'events.rsvp'));

-- attendance: attendance.view to read (+ self-read of own check-in for QR
-- confirmation UX); attendance.manage to write.
drop policy if exists attendance_select_view on attendance;
create policy attendance_select_view on attendance for select
  to authenticated using (
    user_id = auth.uid() or fn_has_permission(auth.uid(), 'attendance.view')
  );

drop policy if exists attendance_write_manage on attendance;
create policy attendance_write_manage on attendance for all
  to authenticated using (fn_has_permission(auth.uid(), 'attendance.manage'))
  with check (fn_has_permission(auth.uid(), 'attendance.manage'));

-- event_resources: members read; events.manage writes.
drop policy if exists event_resources_select_members on event_resources;
create policy event_resources_select_members on event_resources for select
  to authenticated using (fn_is_member(auth.uid()));

drop policy if exists event_resources_manage_all on event_resources;
create policy event_resources_manage_all on event_resources for all
  to authenticated using (fn_has_permission(auth.uid(), 'events.manage'))
  with check (fn_has_permission(auth.uid(), 'events.manage'));
