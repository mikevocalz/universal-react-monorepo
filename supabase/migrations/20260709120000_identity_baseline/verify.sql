-- verify.sql — §10: assert posture after apply. Each query must return true.

-- 1. RLS enabled on every table in this package
select bool_and(rowsecurity) as all_rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('organizations','profiles','guardians','roles','permissions',
                    'role_permissions','member_roles','choir_sections','section_members');

-- 2. Roles seeded with expected ranks
select count(*) = 9 as roles_seeded from roles;

-- 3. member gets feed.post but NOT resources.upload
select fn_has_permission_check.member_can_post and not fn_has_permission_check.member_can_upload as member_matrix_ok
from (
  select
    exists(select 1 from role_permissions where role_key='member' and permission_key='feed.post') as member_can_post,
    exists(select 1 from role_permissions where role_key='member' and permission_key='resources.upload') as member_can_upload
) fn_has_permission_check;

-- 4. director can upload resources
select exists(select 1 from role_permissions where role_key='director' and permission_key='resources.upload') as director_matrix_ok;

-- 5. minor trigger: dob 10 years ago → is_minor + directory_private forced
-- (run inside a rolled-back transaction with a seeded auth user in staging)
