-- verify.sql — §10: assert posture after apply. Each query must return true.

-- 1. RLS enabled on every table in this package
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('media_items','albums','album_items',
                    'playlists','playlist_items');

-- 2. Deny-by-default: NO policy grants anon on any package table
select count(*) = 0 as no_anon_policies
from pg_policies
where schemaname = 'public'
  and tablename in ('media_items','albums','album_items',
                    'playlists','playlist_items')
  and roles @> '{anon}';

-- 3. Every permission key referenced by a policy exists in the seed
select bool_and(exists (select 1 from permissions where key = p)) as policy_perms_seeded
from unnest(array['media.view','media.upload']) as p;

-- 4. Package indexes present
select count(*) = 2 as package_indexes_present
from pg_indexes
where schemaname = 'public'
  and indexname in ('idx_media_items_org_collection_recorded',
                    'idx_playlist_items_playlist_sort');

-- 5. Semantic (§6): is_public and featured default to FALSE — nothing is
--    born public; publishing is an explicit, release-gated act.
select bool_and(column_default = 'false') as media_flags_default_private
from information_schema.columns
where table_schema = 'public' and table_name = 'media_items'
  and column_name in ('is_public','featured');

-- 6. Semantic: kind check constraint landed
select exists (
  select 1
  from information_schema.check_constraints cc
  join information_schema.constraint_column_usage ccu
    on ccu.constraint_name = cc.constraint_name
   and ccu.constraint_schema = cc.constraint_schema
  where cc.constraint_schema = 'public'
    and ccu.table_name = 'media_items' and ccu.column_name = 'kind'
) as kind_check_present;

-- 7. Semantic: junction PKs enforce no duplicate memberships
select count(*) = 2 as junction_pks_present
from information_schema.table_constraints
where constraint_schema = 'public'
  and constraint_type = 'PRIMARY KEY'
  and table_name in ('album_items','playlist_items');

-- 8. Behavioral RLS checks (anon reads 0 rows even for is_public; member
--    reads private items; non-member authenticated reads ONLY is_public;
--    playlist visibility follows owner/is_shared) run inside a rolled-back
--    transaction with seeded auth users in staging — see contract-tests.md.
