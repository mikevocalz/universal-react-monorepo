-- down.sql — reverse-order teardown of the score cluster.
-- fn_can_access_score drops LAST: policies on score_versions/parts/annotations/
-- bookmarks/director_notes reference it and must go first (with their tables).
drop table if exists access_logs;
drop table if exists folder_songs;
drop table if exists repertoire_folders;
drop table if exists director_notes;
drop table if exists score_bookmarks;
drop table if exists score_annotations;
drop table if exists practice_events;
drop table if exists practice_sessions;
drop table if exists member_assignments;
drop table if exists part_mappings;
drop table if exists score_parts;
drop table if exists score_versions;
drop table if exists score_files;
drop table if exists licenses;
drop function if exists fn_can_access_score(uuid, uuid);
