-- down.sql — full teardown of the events cluster (reverse dependency order).
-- Does NOT touch identity-baseline objects (organizations, profiles, helper fns).
drop table if exists event_resources;
drop table if exists attendance;
drop table if exists rsvps;
drop trigger if exists trg_events_touch_updated_at on events;
drop table if exists events;
drop function if exists fn_events_touch_updated_at();
