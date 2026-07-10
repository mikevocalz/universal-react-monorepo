-- verify.sql — §10: assert posture after apply. Each query must return true.

-- 1. RLS enabled on every table in this package
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('resource_folders','resource_items','documents',
                    'downloads','favorites');

-- 2. Deny-by-default: no policy in this package targets anon
select count(*) = 0 as no_anon_policies
from pg_policies
where schemaname = 'public'
  and tablename in ('resource_folders','resource_items','documents',
                    'downloads','favorites')
  and 'anon' = any(roles);

-- 3. Permission keys the policies depend on are seeded (identity baseline)
select count(*) = 2 as resource_perms_seeded
from permissions
where key in ('resources.view','resources.upload');

-- 4. downloads/favorites have NO update policy (immutable own-row design)
select count(*) = 0 as no_update_on_ledgers
from pg_policies
where schemaname = 'public'
  and tablename in ('downloads','favorites')
  and cmd in ('UPDATE','ALL');

-- 5. Indexes present
select count(*) = 3 as indexes_present
from pg_indexes
where schemaname = 'public'
  and indexname in ('idx_resource_items_folder_title',
                    'idx_documents_org_category',
                    'idx_favorites_user_type');

-- 6. kind/category/entity_type check constraints reject bad values
--    (run inside a rolled-back transaction in staging):
--    insert into resource_items (folder_id, organization_id, kind, title)
--      values ('...', '...', 'bogus', 'x');  -- must fail 23514
