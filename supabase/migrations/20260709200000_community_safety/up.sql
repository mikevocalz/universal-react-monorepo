-- 20260709200000_community_safety / up.sql. Idempotent.

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(user_id) on delete cascade,
  entity_type text not null check (entity_type in ('post','comment','media_item','profile')),
  entity_id uuid not null,
  reason text not null check (reason in ('inappropriate','spam','safety','other')),
  detail text,
  status text not null default 'open' check (status in ('open','reviewed','actioned','dismissed')),
  reviewed_by uuid references profiles(user_id),
  created_at timestamptz not null default now(),
  unique (reporter_id, entity_type, entity_id)
);

create table if not exists user_blocks (
  blocker_id uuid not null references profiles(user_id) on delete cascade,
  blocked_id uuid not null references profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table reports enable row level security;
alter table user_blocks enable row level security;

-- reports: members file their own; moderators read/triage all
drop policy if exists reports_insert_own on reports;
create policy reports_insert_own on reports for insert
  to authenticated with check (reporter_id = auth.uid() and fn_is_member(auth.uid()));
drop policy if exists reports_select_own on reports;
create policy reports_select_own on reports for select
  to authenticated using (reporter_id = auth.uid());
drop policy if exists reports_moderate on reports;
create policy reports_moderate on reports for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- blocks: own rows only, both directions readable by the blocker only
drop policy if exists blocks_own on user_blocks;
create policy blocks_own on user_blocks for all
  to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

create index if not exists idx_reports_status on reports (status, created_at desc);
