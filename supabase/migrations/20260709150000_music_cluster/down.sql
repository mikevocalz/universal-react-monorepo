-- down.sql — full teardown of the music cluster (greenfield-safe).
-- Reverse dependency order; policies/indexes/triggers drop with their tables.
drop table if exists practice_progress;
drop table if exists rehearsal_recordings;
drop table if exists rehearsals;
drop table if exists practice_tracks;
drop table if exists sheet_music;
drop table if exists song_parts;
drop table if exists song_versions;
drop trigger if exists trg_songs_touch on songs;
drop table if exists songs;
drop function if exists fn_touch_updated_at();
