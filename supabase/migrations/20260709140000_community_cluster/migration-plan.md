# Community cluster — plan (§10: Plan → Prove → Apply → Verify → Rollback-ready)

**Scope:** posts (org-wide + section feeds), polymorphic comments / reactions /
bookmarks (§3.1 — one table each, keyed `(entity_type, entity_id)`, shared by
posts, events, songs, rehearsals, media, announcements, documents), mentions,
hashtags, polls. §6 minor moderation gate via trigger. Deny-by-default RLS on
all ten tables.

**Why now:** the feed is the engagement core; every later domain (songs,
rehearsals, media, announcements) plugs into the SAME comments/reactions/
bookmarks tables, so the polymorphic contract must land before those domains
ship their surfaces.

**Depends on:** `20260709120000_identity_baseline` — FKs to organizations /
profiles / choir_sections, `profiles.is_minor` (read by the minor gate),
helper fns, and the seeded `feed.view` / `feed.post` / `feed.moderate`
permissions. Independent of the events cluster (no FK into it; an event is
referenced only as `(entity_type='event', entity_id)` — deliberately unenforced,
see below).

**§3.1 polymorphism trade-off (accepted):** `entity_id` carries no FK — Postgres
cannot FK one column into seven tables. Integrity is the writing domain's job
(each domain deletes its children via its own cascade fn or scheduled sweep —
tracked for the maintenance package). In exchange, a new commentable domain
costs ONE check-constraint value, not three new tables.

**§6 minors:** `fn_minor_moderation_gate` (security definer, pinned
search_path) forces `moderation_status = 'pending'` on insert of posts AND
comments when `profiles.is_minor` — server-enforced, client cannot opt out.
`fn_posts_guard_update` blocks non-moderators from flipping moderation_status
or pinned on update.

**Phasing:** single package — greenfield, no existing clients. Idempotent
(`if not exists` / `create or replace` / `drop policy if exists`).

**Deferred (tracked, not in this package):**
- Orphan sweep for polymorphic children of hard-deleted entities.
- Reaction/comment aggregate counts for feed cards (security definer fn or
  materialized counts — measure first).
- Notification fan-out for mentions/poll closes (notifications domain).

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients (additive package)
- [x] RLS present on every table (verify.sql asserts)
- [x] No `to anon` policy anywhere (verify.sql asserts)
- [x] §6 minor gate trigger asserted by verify.sql
- [x] verify.sql + rollback.sql included
- [x] rls-review.md + performance-review.md + contract-tests.md included
- [x] down.sql drops nothing owned by other packages
