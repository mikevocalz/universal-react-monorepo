# Performance review — events cluster

Every index, justified:

- `idx_events_org_starts_at (organization_id, starts_at desc)` — the app's
  primary query: "upcoming/recent events for my org, newest-first". Serves both
  the `where organization_id = ?` filter and the `order by starts_at desc`
  without a sort node. Also backs the org FK for cascade-free lookups.
- `idx_rsvps_user (user_id)` — "my RSVPs" screen and the own-row RLS predicate
  (`user_id = auth.uid()`); the PK `(event_id, user_id)` leads on event_id so it
  cannot serve user-side lookups. Per-event rsvp listing (director view) is
  served by the PK prefix.
- `idx_attendance_user (user_id)` — same shape as rsvps: per-member attendance
  history (streaks/analytics later) + own-row RLS predicate; PK leads on
  event_id and covers the per-event roster instead.
- `idx_event_resources_event (event_id, sort)` — resources are always fetched
  as "all resources for event X ordered by sort"; composite serves filter +
  order in one scan and doubles as the FK index for event deletion cascades.

Not indexed (deliberately):
- `events.is_public` — tiny selectivity win, partial index can come with the
  www surface if `pg_stat_statements` shows need.
- `rsvps.status` / `attendance.method` — only ever read within an
  already-narrow event_id or user_id slice.

Policy overhead: predicates reuse the STABLE `fn_is_member`/`fn_has_permission`
helpers (cached per statement; role tables tiny — see identity-baseline
review). Own-row predicates (`user_id = auth.uid()`) are index-served by the
user_id indexes above. Trigger fires on events update only — no hot-path cost.
