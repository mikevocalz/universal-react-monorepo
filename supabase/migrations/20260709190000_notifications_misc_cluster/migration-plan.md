# Notifications & misc cluster — plan (§10: Plan → Prove → Apply → Verify → Rollback-ready)

**Scope:** notifications, notification_preferences, push_tokens, announcements,
prayer_requests, volunteer_assignments, audit_logs, app_settings.
Deny-by-default RLS everywhere; audit_logs is INSERT-ONLY by design with **no
client write path at all** (service-role/server writes only).

**Why now:** cross-cutting surfaces — every earlier domain fans out into
notifications, and audit_logs must exist before any privileged mutation ships
so nothing privileged is ever unaudited.

**Dependencies:** identity baseline (20260709120000) — organizations, profiles,
`fn_is_member` / `fn_has_permission`, and the seeded `announcements.manage`,
`feed.view`, `feed.post`, `feed.moderate`, `events.manage`, `analytics.view`,
`roles.manage` permission keys. `volunteer_assignments.event_id` references
`events` **via a guarded FK**: the events cluster is a separate package, so the
constraint is added only if `public.events` exists at apply time (a DO block).
When packages apply in timestamp order the events cluster lands first and the
FK attaches; standalone application of this package still succeeds and the FK
can be attached by re-applying up.sql (idempotent) after events exists.

**Phasing:** single package — no existing clients to break (greenfield).
Idempotent (`if not exists` / `create or replace` / `drop policy if exists`)
so re-apply is safe.

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients (additive package)
- [x] RLS present on every table (verify.sql asserts)
- [x] No `to anon` policy anywhere (verify.sql asserts)
- [x] audit_logs has zero client write policies (verify.sql asserts)
- [x] verify.sql + rollback.sql included
- [x] rls-review.md + performance-review.md + contract-tests.md included

**Design notes:**
- `notifications.kind` is deliberately an open text column (documented values:
  event_reminder, rsvp_reminder, new_resource, announcement, mention,
  comment_reply, birthday, director_message, live_start, download_complete) —
  new kinds ship without a migration; notification_preferences keys off the
  same strings.
- `audit_logs.actor_id` is `on delete set null` so audit history survives
  profile deletion (§6 retention: the action record outlives the actor link).
- `prayer_requests.is_anonymous` hides the author **in the app display layer
  only**; the row still carries author_id (see rls-review residual risk).
