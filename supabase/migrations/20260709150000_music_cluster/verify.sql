-- verify.sql — §10: assert posture after apply. Each query must return true.

-- 1. RLS enabled on every table in this package
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('songs','song_versions','song_parts','sheet_music',
                    'practice_tracks','rehearsals','rehearsal_recordings',
                    'practice_progress');

-- 2. Deny-by-default: NO policy grants anon on any package table
select count(*) = 0 as no_anon_policies
from pg_policies
where schemaname = 'public'
  and tablename in ('songs','song_versions','song_parts','sheet_music',
                    'practice_tracks','rehearsals','rehearsal_recordings',
                    'practice_progress')
  and roles @> '{anon}';

-- 3. Every permission key referenced by a policy exists in the seed
select bool_and(exists (select 1 from permissions where key = p)) as policy_perms_seeded
from unnest(array['resources.view','resources.upload','events.manage',
                  'attendance.view']) as p;

-- 4. Package indexes present (incl. the one-current-version guard)
select count(*) = 4 as package_indexes_present
from pg_indexes
where schemaname = 'public'
  and indexname in ('idx_songs_org_title','idx_song_parts_version_sort',
                    'idx_practice_progress_version','uq_song_versions_current');

-- 5. Semantic: check constraints landed (difficulty / part / kind / status)
select count(*) >= 4 as check_constraints_present
from information_schema.check_constraints cc
join information_schema.constraint_column_usage ccu
  on ccu.constraint_name = cc.constraint_name
 and ccu.constraint_schema = cc.constraint_schema
where cc.constraint_schema = 'public'
  and ccu.table_name in ('songs','song_parts','rehearsal_recordings','practice_progress')
  and ccu.column_name in ('difficulty','part','kind','status');

-- 6. Semantic: practice_progress defaults
select bool_and(ok) as practice_progress_defaults_ok
from (
  select column_default like '%not_started%' as ok
  from information_schema.columns
  where table_schema = 'public' and table_name = 'practice_progress'
    and column_name = 'status'
  union all
  select column_default = '0'
  from information_schema.columns
  where table_schema = 'public' and table_name = 'practice_progress'
    and column_name = 'minutes_practiced'
) d;

-- 7. rehearsals.event_id FK attached iff events table exists
select (to_regclass('public.events') is null)
       or exists (select 1 from pg_constraint where conname = 'rehearsals_event_id_fkey')
       as rehearsal_event_fk_consistent;

-- 8. Behavioral RLS checks (member can read songs, anon reads 0 rows,
--    member A cannot read member B's practice_progress without attendance.view)
--    run inside a rolled-back transaction with seeded auth users in staging —
--    see contract-tests.md.
