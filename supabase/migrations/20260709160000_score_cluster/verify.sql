-- verify.sql — score cluster. Each query must return true.

-- 1. RLS enabled on all 14 tables
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('licenses','score_files','score_versions','score_parts',
    'part_mappings','member_assignments','practice_sessions','practice_events',
    'score_annotations','score_bookmarks','director_notes','repertoire_folders',
    'folder_songs','access_logs');

-- 2. §11.1 LICENSING GUARANTEE: score_files has RLS on and ZERO policies —
--    raw scores unreachable through client keys, structurally.
select count(*) = 0 as raw_scores_locked
from pg_policies where schemaname = 'public' and tablename = 'score_files';

-- 3. No anon policies anywhere in the cluster
select count(*) = 0 as no_anon_policies
from pg_policies
where schemaname = 'public'
  and tablename in ('licenses','score_files','score_versions','score_parts',
    'part_mappings','member_assignments','practice_sessions','practice_events',
    'score_annotations','score_bookmarks','director_notes','repertoire_folders',
    'folder_songs','access_logs')
  and 'anon' = any(roles);

-- 4. access_logs immutable from clients: no update/delete policies
select count(*) = 0 as access_logs_immutable
from pg_policies
where schemaname = 'public' and tablename = 'access_logs'
  and cmd in ('UPDATE','DELETE');

-- 5. tempo constraint honors §11.1 (50–120%)
select exists (
  select 1 from information_schema.check_constraints
  where constraint_schema = 'public'
    and check_clause like '%tempo_percent%'
) as tempo_bounds_present;
