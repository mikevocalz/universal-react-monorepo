-- verify.sql — §10: assert posture after apply. Each query must return true.

-- 1. RLS enabled on every table in this package
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('posts','comments','reactions','bookmarks','mentions',
                    'hashtags','post_hashtags','polls','poll_options','poll_votes');

-- 2. Deny-by-default: no policy in this package grants anything to anon
select count(*) = 0 as no_anon_policies
from pg_policies
where schemaname = 'public'
  and tablename in ('posts','comments','reactions','bookmarks','mentions',
                    'hashtags','post_hashtags','polls','poll_options','poll_votes')
  and 'anon' = any(roles);

-- 3. §6 minor gate wired on BOTH authored-content tables
select count(*) = 2 as minor_gate_triggers_present
from pg_trigger
where tgname in ('trg_posts_minor_gate','trg_comments_minor_gate')
  and not tgisinternal;

-- 4. mentions exactly-one-parent invariant present
select count(*) >= 1 as mentions_xor_check_present
from pg_constraint
where conrelid = 'public.mentions'::regclass
  and contype = 'c'
  and pg_get_constraintdef(oid) ilike '%num_nonnulls%';

-- 5. Polymorphic tables share the same entity_type domain (§3.1)
select count(*) = 3 as entity_type_checks_present
from pg_constraint
where conrelid in ('public.comments'::regclass,
                   'public.reactions'::regclass,
                   'public.bookmarks'::regclass)
  and contype = 'c'
  and pg_get_constraintdef(oid) ilike '%entity_type%';
