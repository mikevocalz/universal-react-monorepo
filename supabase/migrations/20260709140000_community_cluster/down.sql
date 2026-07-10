-- down.sql — full teardown of the community cluster (reverse dependency order).
-- Does NOT touch identity-baseline or events-cluster objects.
drop table if exists poll_votes;
drop table if exists poll_options;
drop table if exists polls;
drop table if exists post_hashtags;
drop table if exists hashtags;
drop table if exists mentions;
drop table if exists bookmarks;
drop table if exists reactions;
drop trigger if exists trg_comments_minor_gate on comments;
drop table if exists comments;
drop trigger if exists trg_posts_guard_update on posts;
drop trigger if exists trg_posts_minor_gate on posts;
drop table if exists posts;
drop function if exists fn_posts_guard_update();
drop function if exists fn_minor_moderation_gate();
