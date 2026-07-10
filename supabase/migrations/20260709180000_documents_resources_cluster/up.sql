-- 20260709180000_documents_resources_cluster / up.sql
-- Resource library, document vault, downloads audit, favorites (§6, §10). Idempotent.
-- Depends on: 20260709120000_identity_baseline (organizations, profiles,
-- fn_is_member, fn_has_permission, seeded resources.* permission keys).

-- ---------- resource_folders ----------
create table if not exists resource_folders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  parent_id uuid references resource_folders(id) on delete cascade,
  name text not null,
  folder_type text check (folder_type in
    ('sheet-music','part-recordings','warm-ups','lyrics','videos',
     'pronunciation','notes','handbooks','forms','schedules')),
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- resource_items ----------
create table if not exists resource_items (
  id uuid primary key default gen_random_uuid(),
  folder_id uuid not null references resource_folders(id) on delete cascade,
  organization_id uuid not null references organizations(id),
  kind text not null check (kind in ('file','link','song_ref','media_ref')),
  title text not null,
  path text,           -- private storage path (kind = 'file')
  url text,            -- external link (kind = 'link')
  song_id uuid,        -- soft ref; songs cluster is a separate package
  media_item_id uuid,  -- soft ref; media cluster is a separate package
  file_type text,
  size_bytes bigint,
  uploaded_by uuid references profiles(user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function fn_resources_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_resource_items_touch on resource_items;
create trigger trg_resource_items_touch
  before update on resource_items
  for each row execute function fn_resources_touch();

-- ---------- documents ----------
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  title text not null,
  category text not null check (category in
    ('bylaws','minutes','policies','forms','handbook','other')),
  pdf_path text,       -- private storage path
  size_bytes bigint,
  updated_by uuid references profiles(user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_documents_touch on documents;
create trigger trg_documents_touch
  before update on documents
  for each row execute function fn_resources_touch();

-- ---------- downloads (§6: also the offline re-validation audit surface) ----------
create table if not exists downloads (
  user_id uuid not null references profiles(user_id) on delete cascade,
  entity_type text not null check (entity_type in
    ('resource_item','document','song_part','media_item','score_bundle')),
  entity_id uuid not null,
  downloaded_at timestamptz not null default now(),
  device_label text,
  primary key (user_id, entity_type, entity_id)
);

-- ---------- favorites ----------
create table if not exists favorites (
  user_id uuid not null references profiles(user_id) on delete cascade,
  entity_type text not null check (entity_type in
    ('resource_item','document','song','media_item','post','event')),
  entity_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, entity_type, entity_id)
);

-- ---------- indexes ----------
create index if not exists idx_resource_items_folder_title
  on resource_items (folder_id, title);
create index if not exists idx_documents_org_category
  on documents (organization_id, category);
create index if not exists idx_favorites_user_type
  on favorites (user_id, entity_type);

-- ---------- RLS: deny-by-default on ALL tables ----------
alter table resource_folders enable row level security;
alter table resource_items   enable row level security;
alter table documents        enable row level security;
alter table downloads        enable row level security;
alter table favorites        enable row level security;

-- resource_folders: resources.view reads; resources.upload writes
drop policy if exists resource_folders_select_view on resource_folders;
create policy resource_folders_select_view on resource_folders for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists resource_folders_write_upload on resource_folders;
create policy resource_folders_write_upload on resource_folders for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- resource_items: resources.view reads; resources.upload writes
drop policy if exists resource_items_select_view on resource_items;
create policy resource_items_select_view on resource_items for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists resource_items_write_upload on resource_items;
create policy resource_items_write_upload on resource_items for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- documents: resources.view reads; resources.upload writes
drop policy if exists documents_select_view on documents;
create policy documents_select_view on documents for select
  to authenticated using (fn_has_permission(auth.uid(), 'resources.view'));

drop policy if exists documents_write_upload on documents;
create policy documents_write_upload on documents for all
  to authenticated using (fn_has_permission(auth.uid(), 'resources.upload'))
  with check (fn_has_permission(auth.uid(), 'resources.upload'));

-- downloads: own-row ONLY (select / insert / delete). No update policy:
-- a download record is immutable; re-download upserts via delete+insert.
drop policy if exists downloads_select_own on downloads;
create policy downloads_select_own on downloads for select
  to authenticated using (user_id = auth.uid());

drop policy if exists downloads_insert_own on downloads;
create policy downloads_insert_own on downloads for insert
  to authenticated with check (user_id = auth.uid());

drop policy if exists downloads_delete_own on downloads;
create policy downloads_delete_own on downloads for delete
  to authenticated using (user_id = auth.uid());

-- favorites: own-row ONLY (select / insert / delete)
drop policy if exists favorites_select_own on favorites;
create policy favorites_select_own on favorites for select
  to authenticated using (user_id = auth.uid());

drop policy if exists favorites_insert_own on favorites;
create policy favorites_insert_own on favorites for insert
  to authenticated with check (user_id = auth.uid());

drop policy if exists favorites_delete_own on favorites;
create policy favorites_delete_own on favorites for delete
  to authenticated using (user_id = auth.uid());
