# Contract tests — notifications & misc cluster

**DB-side matrix (runs at provisioning, once the sos-inspires project exists;
automate as psql script in `supabase/seed/rls-contract.sql`):**

1. Anon: `select * from notifications` → 0 rows; same for all 8 tables.
2. Member A selects notifications → sees only rows where `user_id = A`, never
   B's; marking own notification read (`update ... set read_at = now()`) →
   accepted; updating B's → 0 rows affected.
3. Member A inserts a notification with `user_id = B` → rejected by
   `with check`; with `user_id = A` → accepted (self-only insert).
4. Member upserts own notification_preferences row (kind='birthday',
   channel='email', enabled=false) → accepted; channel='sms' → fails 23514.
5. Member registers a push_token for self → accepted; registering the SAME
   token string again (any user) → unique violation 23505; deleting own
   token → accepted; deleting another user's → 0 rows affected.
6. Announcements: manager (`announcements.manage`) inserts one with
   `publish_at = now() + interval '1 day'` → plain member select does NOT
   return it; manager select DOES; after publish_at passes (or is updated to
   the past) member sees it.
7. Member with `feed.post` inserts a prayer_request with
   `author_id = self` → accepted; with `author_id = other` → rejected.
8. Author updates own prayer_request status → 'answered' → accepted;
   non-author member without `feed.moderate` updates it → 0 rows affected;
   officer with `feed.moderate` archives it → accepted; `status = 'bogus'`
   → fails 23514.
9. Anonymous prayer request: `feed.view` reader still receives `author_id` in
   the row — test asserts the **app layer** masks it (client test), and this
   DB-side test documents that the column is not hidden by RLS.
10. volunteer_assignments: member A selects → sees only own rows;
    `events.manage` holder selects → sees all; member inserts an assignment →
    rejected; manager inserts duplicate (event_id, user_id, role_label) →
    unique violation 23505.
11. audit_logs: member with `analytics.view` selects → rows visible; member
    without it → 0 rows; ANY authenticated insert/update/delete → rejected
    (no policy); service-role insert → accepted (server-only write path).
12. app_settings: member selects → rows visible; member upserts → rejected;
    admin (`roles.manage`) upserts `('feature.live', '{"enabled":true}')` →
    accepted, `updated_at` advanced by touch trigger.
13. verify.sql returns all-true (including the audit_logs no-client-writes
    assertion, the partial-index assertion, and the guarded events-FK
    consistency check).

**Pairing note:** the TS resolver (`@sos/app/permissions`) must gate the
announcements composer on `announcements.manage`, the prayer wall on
`feed.view`/`feed.post`/`feed.moderate`, volunteer admin on `events.manage`,
audit screens on `analytics.view`, and settings admin on `roles.manage` — the
same keys these policies consume. Covered by
`packages/testing/permissions.test.ts` alongside the baseline matrix.
