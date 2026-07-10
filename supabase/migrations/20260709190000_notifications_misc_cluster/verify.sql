-- verify.sql — §10: assert posture after apply. Each query must return true.

-- 1. RLS enabled on every table in this package
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('notifications','notification_preferences','push_tokens',
                    'announcements','prayer_requests','volunteer_assignments',
                    'audit_logs','app_settings');

-- 2. Deny-by-default: no policy in this package targets anon
select count(*) = 0 as no_anon_policies
from pg_policies
where schemaname = 'public'
  and tablename in ('notifications','notification_preferences','push_tokens',
                    'announcements','prayer_requests','volunteer_assignments',
                    'audit_logs','app_settings')
  and 'anon' = any(roles);

-- 3. audit_logs is read-only for clients: its ONLY policy is a SELECT
--    (no INSERT/UPDATE/DELETE/ALL policy → service-role/server writes only)
select count(*) = 0 as audit_logs_no_client_writes
from pg_policies
where schemaname = 'public'
  and tablename = 'audit_logs'
  and cmd <> 'SELECT';

-- 4. Permission keys the policies depend on are seeded (identity baseline)
select count(*) = 6 as perms_seeded
from permissions
where key in ('announcements.manage','feed.view','feed.post','feed.moderate',
              'events.manage','analytics.view');
-- (roles.manage checked separately: 7th key, kept explicit)
select exists(select 1 from permissions where key = 'roles.manage') as roles_manage_seeded;

-- 5. Indexes present, and the unread index is PARTIAL on read_at is null
select count(*) = 3 as indexes_present
from pg_indexes
where schemaname = 'public'
  and indexname in ('idx_notifications_user_unread',
                    'idx_announcements_org_publish',
                    'idx_audit_logs_entity');
select indexdef ilike '%where%read_at is null%' as unread_index_is_partial
from pg_indexes
where schemaname = 'public' and indexname = 'idx_notifications_user_unread';

-- 6. Guarded events FK: attached iff the events table exists
select (to_regclass('public.events') is null)
       or exists (
         select 1 from pg_constraint
         where conname = 'volunteer_assignments_event_id_fkey'
           and conrelid = 'volunteer_assignments'::regclass
       ) as events_fk_consistent;

-- 7. Semantic spot-checks (run inside a rolled-back transaction in staging):
--    insert into push_tokens (user_id, token, platform)
--      values ('...', 't', 'windows');            -- must fail 23514
--    insert into prayer_requests (..., status => 'bogus');  -- must fail 23514
--    future-dated announcement invisible to plain member; visible to
--    announcements.manage holder.
