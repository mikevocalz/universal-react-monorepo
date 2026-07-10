-- 20260709170000_media_cluster / up.sql
-- Media domain: gallery items (Bunny CDN-backed), curated albums, and
-- personal/shared playlists. Deny-by-default RLS (§6). Idempotent.
-- NOTE: media binaries live on Bunny CDN (project decision) — this package
-- stores Bunny ids/paths only and models NO storage buckets.

create extension if not exists pgcrypto;

-- ---------- media_items ----------
create table if not exists media_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  kind text not null check (kind in ('audio','video','image')),
  title text not null,
  description text,
  path text,                    -- private storage path OR Bunny CDN id
  bunny_video_id text,          -- Bunny Stream video GUID (video kind)
  poster_path text,
  duration_seconds int,
  collection text,              -- e.g. 'Performances', 'Christmas'
  recorded_at date,
  -- §6: public only when every FEATURED MINOR has a guardian media_release —
  -- enforced at the publish workflow (see rls-review.md).
  is_public boolean not null default false,
  featured boolean not null default false,
  created_by uuid references profiles(user_id),
  created_at timestamptz not null default now()
);

-- ---------- albums ----------
create table if not exists albums (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  title text not null,
  description text,
  cover_path text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists album_items (
  album_id uuid not null references albums(id) on delete cascade,
  media_item_id uuid not null references media_items(id) on delete cascade,
  sort int not null default 0,
  primary key (album_id, media_item_id)
);

-- ---------- playlists ----------
create table if not exists playlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(user_id) on delete cascade,
  title text not null,
  is_shared boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists playlist_items (
  playlist_id uuid not null references playlists(id) on delete cascade,
  media_item_id uuid not null references media_items(id) on delete cascade,
  sort int not null default 0,
  primary key (playlist_id, media_item_id)
);

-- ---------- indexes (see performance-review.md) ----------
create index if not exists idx_media_items_org_collection_recorded
  on media_items (organization_id, collection, recorded_at desc);
create index if not exists idx_playlist_items_playlist_sort
  on playlist_items (playlist_id, sort);

-- ---------- RLS: deny-by-default on ALL tables ----------
alter table media_items    enable row level security;
alter table albums         enable row level security;
alter table album_items    enable row level security;
alter table playlists      enable row level security;
alter table playlist_items enable row level security;

-- ---------- policies ----------

-- media_items: members read everything via media.view; is_public rows are
-- readable by ANY authenticated user (still never anon — the public website
-- reads via a service-role edge function).
drop policy if exists media_items_select_scoped on media_items;
create policy media_items_select_scoped on media_items for select
  to authenticated using (
    is_public or fn_has_permission(auth.uid(), 'media.view')
  );

drop policy if exists media_items_write_upload on media_items;
create policy media_items_write_upload on media_items for all
  to authenticated using (fn_has_permission(auth.uid(), 'media.upload'))
  with check (fn_has_permission(auth.uid(), 'media.upload'));

-- albums + album_items: member-only curation surface.
drop policy if exists albums_select_media on albums;
create policy albums_select_media on albums for select
  to authenticated using (fn_has_permission(auth.uid(), 'media.view'));

drop policy if exists albums_write_upload on albums;
create policy albums_write_upload on albums for all
  to authenticated using (fn_has_permission(auth.uid(), 'media.upload'))
  with check (fn_has_permission(auth.uid(), 'media.upload'));

drop policy if exists album_items_select_media on album_items;
create policy album_items_select_media on album_items for select
  to authenticated using (fn_has_permission(auth.uid(), 'media.view'));

drop policy if exists album_items_write_upload on album_items;
create policy album_items_write_upload on album_items for all
  to authenticated using (fn_has_permission(auth.uid(), 'media.upload'))
  with check (fn_has_permission(auth.uid(), 'media.upload'));

-- playlists: owner has full control; shared playlists readable by members.
drop policy if exists playlists_owner_all on playlists;
create policy playlists_owner_all on playlists for all
  to authenticated using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists playlists_select_shared on playlists;
create policy playlists_select_shared on playlists for select
  to authenticated using (is_shared and fn_is_member(auth.uid()));

-- playlist_items: visibility/writability follow the parent playlist.
drop policy if exists playlist_items_select_via_playlist on playlist_items;
create policy playlist_items_select_via_playlist on playlist_items for select
  to authenticated using (
    exists (
      select 1 from playlists p
      where p.id = playlist_id
        and (p.owner_id = auth.uid()
             or (p.is_shared and fn_is_member(auth.uid())))
    )
  );

drop policy if exists playlist_items_owner_write on playlist_items;
create policy playlist_items_owner_write on playlist_items for all
  to authenticated
  using (
    exists (
      select 1 from playlists p
      where p.id = playlist_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from playlists p
      where p.id = playlist_id and p.owner_id = auth.uid()
    )
  );
