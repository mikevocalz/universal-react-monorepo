-- verify.sql — each query must return true.
select count(*) = 6 as fts_columns_present
from information_schema.columns where column_name = 'fts'
  and table_name in ('songs','events','posts','documents','media_items','announcements');

select exists(
  select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where p.proname = 'fn_global_search' and n.nspname = 'public'
    and not p.prosecdef  -- INVOKER, not definer: the §14 guarantee
) as search_is_invoker_security;
