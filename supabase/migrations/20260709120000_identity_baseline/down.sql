-- down.sql — full teardown of the identity baseline (greenfield-safe).
drop table if exists section_members;
drop table if exists choir_sections;
drop table if exists member_roles;
drop table if exists role_permissions;
drop table if exists permissions;
drop table if exists roles;
drop table if exists guardians;
drop trigger if exists trg_profiles_minor_flags on profiles;
drop function if exists fn_profiles_minor_flags();
drop table if exists profiles;
drop table if exists organizations;
drop function if exists fn_has_permission(uuid, text);
drop function if exists fn_role_rank(uuid);
drop function if exists fn_is_member(uuid);
drop type if exists voice_part;
