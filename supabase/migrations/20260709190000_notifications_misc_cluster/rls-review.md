# RLS review — notifications & misc cluster

**Posture:** RLS enabled on all 8 tables; no `to anon` policy exists anywhere →
anon reads/writes nothing (§6 acceptance). `authenticated` grants are explicit
per table. audit_logs additionally has **no client write path**.

| Table | anon | authenticated |
|---|---|---|
| notifications | ∅ | all ops, own row only (`user_id = auth.uid()`) |
| notification_preferences | ∅ | all ops, own row only |
| push_tokens | ∅ | all ops, own row only |
| announcements | ∅ | select if member and `publish_at <= now()`; all ops `announcements.manage` |
| prayer_requests | ∅ | select `feed.view`; insert own (`author_id = auth.uid()` + `feed.post`); update author or `feed.moderate` |
| volunteer_assignments | ∅ | select own row or `events.manage`; all ops `events.manage` |
| audit_logs | ∅ | select `analytics.view`; **NO insert/update/delete policies** |
| app_settings | ∅ | select if member; all ops `roles.manage` |

**Notes:**
- **notifications insert:** the own-row `for all` policy technically lets a
  user insert a notification addressed to themselves — harmless (self-spam
  only) and it keeps client-side "download_complete"-style local notifications
  possible. Cross-user delivery is server-side (service role bypasses RLS).
- **announcements scheduling:** the plain-member select requires
  `publish_at <= now()`; the `announcements.manage` `for all` policy also
  grants select (OR-combined), so managers see scheduled/future drafts. Pinning
  is a display concern; no separate policy needed.
- **prayer_requests anonymity (§ spec):** `is_anonymous` is honored in the
  **app display layer only** — the row still carries `author_id`, and any
  `feed.view` holder can read it through the REST API. Column-level privacy
  would need a view or column privilege split; deferred deliberately and
  documented here so nobody mistakes this for DB-enforced anonymity.
- **prayer_requests update:** author-or-moderator may update; `with check`
  mirrors `using`, so an author cannot reassign `author_id` to someone who is
  neither themselves nor pass moderation — but an author *can* edit body/status
  of their own request (intended: mark own request 'answered').
- **audit_logs (INSERT-ONLY design):** the table is written exclusively by
  server code using the service-role key, which bypasses RLS. Because RLS is
  enabled and no INSERT/UPDATE/DELETE policy exists for `authenticated`, client
  writes are denied outright — and with no UPDATE/DELETE policy for anyone
  below service role, rows are effectively append-only from the API surface.
  `actor_id` is `on delete set null` so history survives actor deletion.
- **push_tokens:** `token` is globally unique; own-row RLS means a device
  re-registering under a new user must first be deleted by the old owner or by
  the server — the unique violation surfaces as an error, not a silent steal.

**Escalation paths checked:** all permission predicates go through the
baseline's `security definer` helpers with pinned `search_path`. Own-row
policies pin both `using` and `with check` to `auth.uid()`, so no row can be
created for or moved to another user. `app_settings` writes require
`roles.manage` (admin+), matching the baseline's member_roles posture.

**Residual risk:** `organization_id` on announcements/prayer_requests is not
checked against the caller's org — acceptable single-org now (same note as the
baseline and the resources cluster); multi-org needs an org-match predicate.
`volunteer_assignments.assigned_by` is not pinned to `auth.uid()` — acceptable
because only `events.manage` holders can write at all.
