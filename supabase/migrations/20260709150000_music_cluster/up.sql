-- 20260709150000_music_cluster / up.sql
-- Music domain: songs → versions → parts / sheet music / practice tracks;
-- rehearsals + recordings; per-member practice progress.
-- Deny-by-default RLS (§6). Idempotent.

create extension if not exists pgcrypto;

-- ---------- helper: touch updated_at (new fn → security definer, pinned path) ----------
create or replace function fn_touch_updated_at() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------- songs ----------
create table if not exists songs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  title text not null,
  composer text,
  arranger text,
  song_key text,
  tempo_bpm int,
  difficulty text check (difficulty in ('beginner','intermediate','advanced')),
  duration_seconds int,
  cover_art_path text,          -- private storage path
  lyrics text,
  history_notes text,
  created_by uuid references profiles(user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_songs_touch on songs;
create trigger trg_songs_touch
  before update on songs
  for each row execute function fn_touch_updated_at();

-- ---------- song_versions ----------
create table if not exists song_versions (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references songs(id) on delete cascade,
  label text not null,          -- e.g. "2026 arrangement"
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);

-- integrity: at most one current version per song
create unique index if not exists uq_song_versions_current
  on song_versions (song_id) where is_current;

-- ---------- song_parts ----------
create table if not exists song_parts (
  id uuid primary key default gen_random_uuid(),
  song_version_id uuid not null references song_versions(id) on delete cascade,
  part text not null check (part in
    ('soprano','alto','tenor','bass','piano','solo','accompaniment','full')),
  audio_path text,              -- private storage path (§6)
  duration_seconds int,
  sort int not null default 0
);

-- ---------- sheet_music ----------
create table if not exists sheet_music (
  id uuid primary key default gen_random_uuid(),
  song_version_id uuid not null references song_versions(id) on delete cascade,
  pdf_path text not null,       -- private storage path
  page_count int,
  uploaded_by uuid references profiles(user_id),
  created_at timestamptz not null default now()
);

-- ---------- practice_tracks ----------
create table if not exists practice_tracks (
  id uuid primary key default gen_random_uuid(),
  song_version_id uuid not null references song_versions(id) on delete cascade,
  label text not null,          -- 'practice tempo' / 'performance tempo'
  audio_path text,              -- private storage path (§6)
  tempo_percent int not null default 100
);

-- ---------- rehearsals ----------
create table if not exists rehearsals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  event_id uuid,                -- FK to events attached below when that table exists
  title text not null,
  notes text,
  held_at timestamptz,
  created_by uuid references profiles(user_id),
  created_at timestamptz not null default now()
);

-- events cluster may not be applied yet; attach FK only when it is.
-- Re-running this package after the events cluster lands adds the constraint.
do $$ begin
  if to_regclass('public.events') is not null
     and not exists (
       select 1 from pg_constraint where conname = 'rehearsals_event_id_fkey'
     ) then
    alter table rehearsals
      add constraint rehearsals_event_id_fkey
      foreign key (event_id) references events(id) on delete set null;
  end if;
end $$;

-- ---------- rehearsal_recordings ----------
create table if not exists rehearsal_recordings (
  id uuid primary key default gen_random_uuid(),
  rehearsal_id uuid not null references rehearsals(id) on delete cascade,
  kind text not null check (kind in ('audio','video')),
  path text not null,           -- private storage path (§6)
  duration_seconds int,
  label text
);

-- ---------- practice_progress ----------
create table if not exists practice_progress (
  user_id uuid not null references profiles(user_id) on delete cascade,
  song_version_id uuid not null references song_versions(id) on delete cascade,
  status text not null default 'not_started' check (status in
    ('not_started','learning','confident','performance_ready')),
  minutes_practiced int not null default 0,
  last_practiced_at timestamptz,
  primary key (user_id, song_version_id)
);

-- ---------- indexes (see performance-review.md) ----------
create index if not exists idx_songs_org_title
  on songs (organization_id, title);
create index if not exists idx_song_parts_version_sort
  on song_parts (song_version_id, sort);
create index if not exists idx_practice_progress_version
  on practice_progress (song_version_id);

-- ---------- RLS: deny-by-default on ALL tables ----------
alter table songs                enable row level security;
alter table song_versions        enable row level security;
alter table song_parts           enable row level security;
alter table sheet_music          enable row level security;
alter table practice_tracks      enable row level security;
alter table rehearsals           enable row level security;
alter table rehearsal_recordings enable row level security;
alter table practice_progress    enable row level security;

-- ---------- policies ----------
-- Reads: MEMBER-ONLY via resources.view (§6 — private storage paths, no anon).

drop policy if exists songs_select_resources on songs;
create policy songs_select_resources on songs for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists song_versions_select_resources on song_versions;
create policy song_versions_select_resources on song_versions for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists song_parts_select_resources on song_parts;
create policy song_parts_select_resources on song_parts for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists sheet_music_select_resources on sheet_music;
create policy sheet_music_select_resources on sheet_music for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists practice_tracks_select_resources on practice_tracks;
create policy practice_tracks_select_resources on practice_tracks for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists rehearsals_select_resources on rehearsals;
create policy rehearsals_select_resources on rehearsals for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists rehearsal_recordings_select_resources on rehearsal_recordings;
create policy rehearsal_recordings_select_resources on rehearsal_recordings for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

-- Writes: resources.upload for library content.

drop policy if exists songs_write_upload on songs;
create policy songs_write_upload on songs for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

drop policy if exists song_versions_write_upload on song_versions;
create policy song_versions_write_upload on song_versions for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

drop policy if exists song_parts_write_upload on song_parts;
create policy song_parts_write_upload on song_parts for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

drop policy if exists sheet_music_write_upload on sheet_music;
create policy sheet_music_write_upload on sheet_music for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

drop policy if exists practice_tracks_write_upload on practice_tracks;
create policy practice_tracks_write_upload on practice_tracks for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- Writes: events.manage for rehearsals + recordings.

drop policy if exists rehearsals_write_manage on rehearsals;
create policy rehearsals_write_manage on rehearsals for all
  to authenticated using (fn_has_permission(auth.uid(), 'events.manage'))
  with check (fn_has_permission(auth.uid(), 'events.manage'));

drop policy if exists rehearsal_recordings_write_manage on rehearsal_recordings;
create policy rehearsal_recordings_write_manage on rehearsal_recordings for all
  to authenticated using (fn_has_permission(auth.uid(), 'events.manage'))
  with check (fn_has_permission(auth.uid(), 'events.manage'));

-- practice_progress: own-row select/insert/update/delete;
-- attendance.view (section leaders+) may READ members' progress.
-- Simplification: attendance.view reads org-wide, not section-scoped — see rls-review.md.

drop policy if exists practice_progress_select_scoped on practice_progress;
create policy practice_progress_select_scoped on practice_progress for select
  to authenticated using (
    user_id = auth.uid() or fn_has_permission(auth.uid(), 'attendance.view')
  );

drop policy if exists practice_progress_insert_self on practice_progress;
create policy practice_progress_insert_self on practice_progress for insert
  to authenticated with check (user_id = auth.uid());

drop policy if exists practice_progress_update_self on practice_progress;
create policy practice_progress_update_self on practice_progress for update
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists practice_progress_delete_self on practice_progress;
create policy practice_progress_delete_self on practice_progress for delete
  to authenticated using (user_id = auth.uid());
