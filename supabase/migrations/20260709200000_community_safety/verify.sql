-- verify.sql — each query must return true.
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables where schemaname='public' and tablename in ('reports','user_blocks');

select count(*) = 0 as no_anon_policies
from pg_policies where schemaname='public'
  and tablename in ('reports','user_blocks') and 'anon' = any(roles);

select exists(
  select 1 from information_schema.table_constraints
  where table_name='reports' and constraint_type='UNIQUE'
) as duplicate_reports_blocked;
