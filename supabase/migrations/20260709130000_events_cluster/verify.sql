-- verify.sql — §10: assert posture after apply. Each query must return true.

-- 1. RLS enabled on every table in this package
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('events','rsvps','attendance','event_resources');

-- 2. Deny-by-default: no policy in this package grants anything to anon
select count(*) = 0 as no_anon_policies
from pg_policies
where schemaname = 'public'
  and tablename in ('events','rsvps','attendance','event_resources')
  and 'anon' = any(roles);

-- 3. event_type check constraint is present (bad values cannot land)
select count(*) >= 1 as event_type_check_present
from pg_constraint
where conrelid = 'public.events'::regclass
  and contype = 'c'
  and pg_get_constraintdef(oid) ilike '%event_type%';

-- 4. Required indexes exist (feed-of-upcoming-events + per-user lookups)
select count(*) = 3 as required_indexes_present
from pg_indexes
where schemaname = 'public'
  and indexname in ('idx_events_org_starts_at','idx_rsvps_user','idx_attendance_user');
