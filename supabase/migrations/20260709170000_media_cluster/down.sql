-- down.sql — full teardown of the media cluster (greenfield-safe).
-- Reverse dependency order; policies/indexes drop with their tables.
drop table if exists playlist_items;
drop table if exists playlists;
drop table if exists album_items;
drop table if exists albums;
drop table if exists media_items;
