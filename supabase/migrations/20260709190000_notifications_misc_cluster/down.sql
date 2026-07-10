-- down.sql — full teardown of the notifications & misc cluster (greenfield-safe).
-- Reverse of up.sql creation order; identity baseline (and events cluster,
-- if present) are untouched.
drop trigger if exists trg_app_settings_touch on app_settings;
drop table if exists app_settings;
drop table if exists audit_logs;
drop table if exists volunteer_assignments;  -- guarded events FK drops with the table
drop table if exists prayer_requests;
drop trigger if exists trg_announcements_touch on announcements;
drop table if exists announcements;
drop function if exists fn_notifications_touch();
drop table if exists push_tokens;
drop table if exists notification_preferences;
drop table if exists notifications;
