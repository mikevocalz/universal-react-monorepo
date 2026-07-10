-- 20260709190000_notifications_misc_cluster / up.sql
-- Notifications, announcements, prayer requests, volunteering, audit, settings
-- (§6, §10). Idempotent.
-- Depends on: 20260709120000_identity_baseline (organizations, profiles,
-- fn_is_member, fn_has_permission, seeded permission keys). The events FK is
-- guarded (see DO block) because the events cluster is a separate package.

-- ---------- notifications ----------
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  kind text not null,  -- event_reminder | rsvp_reminder | new_resource |
                       -- announcement | mention | comment_reply | birthday |
                       -- director_message | live_start | download_complete
  title text not null,
  body text,
  entity_type text,
  entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- notification_preferences ----------
create table if not exists notification_preferences (
  user_id uuid not null references profiles(user_id) on delete cascade,
  kind text not null,  -- same open vocabulary as notifications.kind
  channel text not null check (channel in ('push','in_app','email')),
  enabled boolean not null default true,
  primary key (user_id, kind, channel)
);

-- ---------- push_tokens ----------
create table if not exists push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  token text not null unique,
  platform text not null check (platform in ('ios','android','web')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

-- ---------- announcements ----------
create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  author_id uuid not null references profiles(user_id),
  title text not null,
  body text not null,
  pinned boolean not null default false,
  publish_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function fn_notifications_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_announcements_touch on announcements;
create trigger trg_announcements_touch
  before update on announcements
  for each row execute function fn_notifications_touch();

-- ---------- prayer_requests ----------
create table if not exists prayer_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  author_id uuid not null references profiles(user_id) on delete cascade,
  body text not null,
  is_anonymous boolean not null default false, -- display-layer anonymity (see rls-review)
  status text not null default 'open'
    check (status in ('open','answered','archived')),
  created_at timestamptz not null default now()
);

-- ---------- volunteer_assignments ----------
create table if not exists volunteer_assignments (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null,  -- FK to events attached by guarded block below
  user_id uuid not null references profiles(user_id) on delete cascade,
  role_label text not null,
  assigned_by uuid references profiles(user_id),
  created_at timestamptz not null default now(),
  unique (event_id, user_id, role_label)
);

-- events cluster is a separate package; attach the FK only if events exists.
-- Idempotent: skipped when already attached; re-run up.sql after the events
-- cluster lands to attach it in a standalone apply.
do $$ begin
  if to_regclass('public.events') is not null
     and not exists (
       select 1 from pg_constraint
       where conname = 'volunteer_assignments_event_id_fkey'
         and conrelid = 'volunteer_assignments'::regclass
     )
  then
    alter table volunteer_assignments
      add constraint volunteer_assignments_event_id_fkey
      foreign key (event_id) references events(id) on delete cascade;
  end if;
end $$;

-- ---------- audit_logs (INSERT-ONLY; service-role/server writes only) ----------
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(user_id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------- app_settings ----------
create table if not exists app_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references profiles(user_id),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_app_settings_touch on app_settings;
create trigger trg_app_settings_touch
  before update on app_settings
  for each row execute function fn_notifications_touch();

-- ---------- indexes ----------
create index if not exists idx_notifications_user_unread
  on notifications (user_id, created_at desc)
  where read_at is null;
create index if not exists idx_announcements_org_publish
  on announcements (organization_id, publish_at desc);
create index if not exists idx_audit_logs_entity
  on audit_logs (entity_type, entity_id, created_at desc);

-- ---------- RLS: deny-by-default on ALL tables ----------
alter table notifications            enable row level security;
alter table notification_preferences enable row level security;
alter table push_tokens              enable row level security;
alter table announcements            enable row level security;
alter table prayer_requests          enable row level security;
alter table volunteer_assignments    enable row level security;
alter table audit_logs               enable row level security;
alter table app_settings             enable row level security;

-- notifications: own-row only, all ops
drop policy if exists notifications_all_own on notifications;
create policy notifications_all_own on notifications for all
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- notification_preferences: own-row only, all ops
drop policy if exists notification_preferences_all_own on notification_preferences;
create policy notification_preferences_all_own on notification_preferences for all
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- push_tokens: own-row only, all ops
drop policy if exists push_tokens_all_own on push_tokens;
create policy push_tokens_all_own on push_tokens for all
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- announcements: members read published; announcements.manage full
-- (the manage `for all` policy also lets managers see future-dated drafts)
drop policy if exists announcements_select_published on announcements;
create policy announcements_select_published on announcements for select
  to authenticated using (fn_is_member(auth.uid()) and publish_at <= now());

drop policy if exists announcements_manage on announcements;
create policy announcements_manage on announcements for all
  to authenticated using (fn_has_permission(auth.uid(), 'announcements.manage'))
  with check (fn_has_permission(auth.uid(), 'announcements.manage'));

-- prayer_requests: feed.view reads; author inserts own (feed.post);
-- author or feed.moderate updates (status changes / moderation)
drop policy if exists prayer_requests_select_feed on prayer_requests;
create policy prayer_requests_select_feed on prayer_requests for select
  to authenticated using (fn_has_permission(auth.uid(), 'feed.view'));

drop policy if exists prayer_requests_insert_author on prayer_requests;
create policy prayer_requests_insert_author on prayer_requests for insert
  to authenticated with check (
    author_id = auth.uid() and fn_has_permission(auth.uid(), 'feed.post')
  );

drop policy if exists prayer_requests_update_scoped on prayer_requests;
create policy prayer_requests_update_scoped on prayer_requests for update
  to authenticated using (
    author_id = auth.uid() or fn_has_permission(auth.uid(), 'feed.moderate')
  ) with check (
    author_id = auth.uid() or fn_has_permission(auth.uid(), 'feed.moderate')
  );

-- volunteer_assignments: members read own; events.manage full
drop policy if exists volunteer_assignments_select_scoped on volunteer_assignments;
create policy volunteer_assignments_select_scoped on volunteer_assignments for select
  to authenticated using (
    user_id = auth.uid() or fn_has_permission(auth.uid(), 'events.manage')
  );

drop policy if exists volunteer_assignments_manage on volunteer_assignments;
create policy volunteer_assignments_manage on volunteer_assignments for all
  to authenticated using (fn_has_permission(auth.uid(), 'events.manage'))
  with check (fn_has_permission(auth.uid(), 'events.manage'));

-- audit_logs: analytics.view reads. NO insert/update/delete policies —
-- clients cannot write; the server writes via service role (bypasses RLS).
drop policy if exists audit_logs_select_analytics on audit_logs;
create policy audit_logs_select_analytics on audit_logs for select
  to authenticated using (fn_has_permission(auth.uid(), 'analytics.view'));

-- app_settings: members read; roles.manage writes
drop policy if exists app_settings_select_members on app_settings;
create policy app_settings_select_members on app_settings for select
  to authenticated using (fn_is_member(auth.uid()));

drop policy if exists app_settings_manage on app_settings;
create policy app_settings_manage on app_settings for all
  to authenticated using (fn_has_permission(auth.uid(), 'roles.manage'))
  with check (fn_has_permission(auth.uid(), 'roles.manage'));
