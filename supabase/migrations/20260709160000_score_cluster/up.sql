-- 20260709160000_score_cluster / up.sql — §11.1 practice engine + licensing. Idempotent.

-- ---------- licenses ----------
create table if not exists licenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  publisher text not null,
  license_notes text,
  purchase_count int not null default 1,
  permitted_digital_use text,
  purchased_at date,
  created_at timestamptz not null default now()
);

-- ---------- raw score files (TRUSTED TIER ONLY) ----------
create table if not exists score_files (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  song_id uuid,                                   -- fk added in music cluster if applied first
  license_id uuid not null references licenses(id),
  original_filename text not null,
  storage_path text not null,                     -- server-tier bucket; never client-readable
  file_type text not null check (file_type in ('musicxml','mxl','pdf')),
  uploaded_by uuid references profiles(user_id),
  created_at timestamptz not null default now()
);

-- ---------- derived, client-consumable ----------
create table if not exists score_versions (
  id uuid primary key default gen_random_uuid(),
  score_file_id uuid not null references score_files(id) on delete cascade,
  song_version_id uuid,
  status text not null default 'processing'
    check (status in ('processing','mapping','published','failed')),
  derived_manifest jsonb not null default '{}',   -- svg pages per width, geometry, timemap refs
  watermark_required boolean not null default true, -- §11.1: Skia watermark layer
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists score_parts (
  id uuid primary key default gen_random_uuid(),
  score_version_id uuid not null references score_versions(id) on delete cascade,
  part text not null check (part in ('soprano','alto','tenor','bass','piano','solo','accompaniment','full')),
  derived_audio_path text,
  note_events_path text,
  sort int not null default 0
);

create table if not exists part_mappings (
  id uuid primary key default gen_random_uuid(),
  score_version_id uuid not null references score_versions(id) on delete cascade,
  staff_index int not null,
  voice_index int,
  mapped_to text not null check (mapped_to in ('soprano','alto','tenor','bass','piano','solo','ignore')),
  mapped_by uuid references profiles(user_id),
  created_at timestamptz not null default now()
);

-- ---------- assignment gating ----------
create table if not exists member_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  score_version_id uuid not null references score_versions(id) on delete cascade,
  user_id uuid references profiles(user_id) on delete cascade,
  section_id uuid references choir_sections(id) on delete cascade,
  assigned_by uuid references profiles(user_id),
  created_at timestamptz not null default now(),
  check (user_id is not null or section_id is not null)
);

create or replace function fn_can_access_score(uid uuid, version_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from member_assignments ma
    join score_versions sv on sv.id = ma.score_version_id
    where ma.score_version_id = version_id
      and sv.status = 'published'
      and (
        ma.user_id = uid
        or ma.section_id in (select section_id from section_members where user_id = uid)
      )
  )
$$;

-- ---------- practice tracking ----------
create table if not exists practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id) on delete cascade,
  score_version_id uuid not null references score_versions(id) on delete cascade,
  part text not null,
  tempo_percent int not null default 100 check (tempo_percent between 50 and 120),
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists practice_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references practice_sessions(id) on delete cascade,
  at timestamptz not null default now(),
  kind text not null check (kind in ('play','pause','loop_set','tempo_change','section_learned','seek')),
  detail jsonb not null default '{}'
);

-- ---------- annotations, bookmarks, notes ----------
create table if not exists score_annotations (
  score_version_id uuid not null references score_versions(id) on delete cascade,
  user_id uuid not null references profiles(user_id) on delete cascade,
  page int not null,
  layer jsonb not null default '{}',              -- Skia ink strokes + text notes
  updated_at timestamptz not null default now(),
  primary key (score_version_id, user_id, page)
);

create table if not exists score_bookmarks (
  user_id uuid not null references profiles(user_id) on delete cascade,
  score_version_id uuid not null references score_versions(id) on delete cascade,
  measure int not null,
  label text,
  created_at timestamptz not null default now(),
  primary key (user_id, score_version_id, measure)
);

create table if not exists director_notes (
  id uuid primary key default gen_random_uuid(),
  score_version_id uuid not null references score_versions(id) on delete cascade,
  author_id uuid not null references profiles(user_id),
  measure_start int,
  measure_end int,
  body text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- repertoire ----------
create table if not exists repertoire_folders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  name text not null,
  season text,
  sort int not null default 0
);

create table if not exists folder_songs (
  folder_id uuid not null references repertoire_folders(id) on delete cascade,
  song_id uuid not null,
  sort int not null default 0,
  primary key (folder_id, song_id)
);

-- ---------- access logging (§11.1: every score access) ----------
create table if not exists access_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(user_id),
  score_version_id uuid not null references score_versions(id) on delete cascade,
  action text not null check (action in ('view','download_bundle','play_part')),
  detail jsonb not null default '{}',
  at timestamptz not null default now()
);

-- ---------- RLS: deny-by-default ----------
alter table licenses            enable row level security;
alter table score_files         enable row level security;  -- ZERO policies: trusted tier only
alter table score_versions      enable row level security;
alter table score_parts         enable row level security;
alter table part_mappings       enable row level security;
alter table member_assignments  enable row level security;
alter table practice_sessions   enable row level security;
alter table practice_events     enable row level security;
alter table score_annotations   enable row level security;
alter table score_bookmarks     enable row level security;
alter table director_notes      enable row level security;
alter table repertoire_folders  enable row level security;
alter table folder_songs        enable row level security;
alter table access_logs         enable row level security;

-- licenses: license records are director+ material
drop policy if exists licenses_rw_directors on licenses;
create policy licenses_rw_directors on licenses for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- score_versions: assigned members read PUBLISHED; directors read/write all
drop policy if exists score_versions_select_assigned on score_versions;
create policy score_versions_select_assigned on score_versions for select
  to authenticated using (fn_can_access_score(auth.uid(), id));
drop policy if exists score_versions_rw_directors on score_versions;
create policy score_versions_rw_directors on score_versions for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- score_parts: via parent version access
drop policy if exists score_parts_select_assigned on score_parts;
create policy score_parts_select_assigned on score_parts for select
  to authenticated using (fn_can_access_score(auth.uid(), score_version_id));
drop policy if exists score_parts_rw_directors on score_parts;
create policy score_parts_rw_directors on score_parts for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- part_mappings: director tool only
drop policy if exists part_mappings_rw_directors on part_mappings;
create policy part_mappings_rw_directors on part_mappings for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- member_assignments: see assignments that target you (directly or via section); directors manage
drop policy if exists assignments_select_own on member_assignments;
create policy assignments_select_own on member_assignments for select
  to authenticated using (
    user_id = auth.uid()
    or section_id in (select section_id from section_members where user_id = auth.uid())
    or fn_has_permission(auth.uid(), 'resources.upload')
  );
drop policy if exists assignments_rw_directors on member_assignments;
create policy assignments_rw_directors on member_assignments
  for all to authenticated
  using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- practice tracking: own rows; directors read for rehearsal analytics (P3)
drop policy if exists practice_sessions_own on practice_sessions;
create policy practice_sessions_own on practice_sessions for all
  to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists practice_sessions_select_directors on practice_sessions;
create policy practice_sessions_select_directors on practice_sessions for select
  to authenticated using (fn_has_permission(auth.uid(), 'analytics.view'));
drop policy if exists practice_events_own on practice_events;
create policy practice_events_own on practice_events for all
  to authenticated using (
    exists (select 1 from practice_sessions ps where ps.id = session_id and ps.user_id = auth.uid())
  ) with check (
    exists (select 1 from practice_sessions ps where ps.id = session_id and ps.user_id = auth.uid())
  );

-- annotations/bookmarks: own rows AND score access (no annotating unassigned scores)
drop policy if exists annotations_own on score_annotations;
create policy annotations_own on score_annotations for all
  to authenticated
  using (user_id = auth.uid() and fn_can_access_score(auth.uid(), score_version_id))
  with check (user_id = auth.uid() and fn_can_access_score(auth.uid(), score_version_id));
drop policy if exists bookmarks_own on score_bookmarks;
create policy bookmarks_own on score_bookmarks for all
  to authenticated
  using (user_id = auth.uid() and fn_can_access_score(auth.uid(), score_version_id))
  with check (user_id = auth.uid() and fn_can_access_score(auth.uid(), score_version_id));

-- director notes: readable with score access; directors write
drop policy if exists director_notes_select_assigned on director_notes;
create policy director_notes_select_assigned on director_notes for select
  to authenticated using (fn_can_access_score(auth.uid(), score_version_id));
drop policy if exists director_notes_rw_directors on director_notes;
create policy director_notes_rw_directors on director_notes for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- repertoire: members read; directors write
drop policy if exists repertoire_select_members on repertoire_folders;
create policy repertoire_select_members on repertoire_folders for select
  to authenticated using (fn_is_member(auth.uid()));
drop policy if exists repertoire_rw_directors on repertoire_folders;
create policy repertoire_rw_directors on repertoire_folders for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));
drop policy if exists folder_songs_select_members on folder_songs;
create policy folder_songs_select_members on folder_songs for select
  to authenticated using (fn_is_member(auth.uid()));
drop policy if exists folder_songs_rw_directors on folder_songs;
create policy folder_songs_rw_directors on folder_songs for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- access logs: insert own, read analytics, immutable otherwise
drop policy if exists access_logs_insert_own on access_logs;
create policy access_logs_insert_own on access_logs for insert
  to authenticated with check (user_id = auth.uid());
drop policy if exists access_logs_select_analytics on access_logs;
create policy access_logs_select_analytics on access_logs for select
  to authenticated using (fn_has_permission(auth.uid(), 'analytics.view'));

-- ---------- indexes ----------
create index if not exists idx_score_parts_version on score_parts (score_version_id, sort);
create index if not exists idx_assignments_user on member_assignments (user_id);
create index if not exists idx_assignments_section on member_assignments (section_id);
create index if not exists idx_practice_sessions_user on practice_sessions (user_id, started_at desc);
create index if not exists idx_access_logs_version on access_logs (score_version_id, at desc);
