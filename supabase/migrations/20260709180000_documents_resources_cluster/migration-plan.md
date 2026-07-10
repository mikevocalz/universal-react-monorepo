# Documents & resources cluster — plan (§10: Plan → Prove → Apply → Verify → Rollback-ready)

**Scope:** resource_folders, resource_items, documents, downloads, favorites.
Deny-by-default RLS everywhere; `resources.view` / `resources.upload` gate the
library surfaces; downloads/favorites are strictly own-row.

**Why now:** the resource library and document vault back the "Resources" and
"Documents" tabs; downloads doubles as the offline-content audit surface (§6)
and must exist before any client ships offline caching.

**Dependencies:** identity baseline (20260709120000) — organizations, profiles,
`fn_is_member` / `fn_has_permission`, and the seeded `resources.view` /
`resources.upload` permission keys. `resource_items.song_id` /
`media_item_id` are intentionally plain uuids (no FK): the songs and media
clusters are separate packages and `kind` already discriminates; the app layer
resolves the reference. Revisit with guarded FKs once those clusters land.

**Phasing:** single package — no existing clients to break (greenfield).
Idempotent (`if not exists` / `create or replace` / `drop policy if exists`)
so re-apply is safe.

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients (additive package)
- [x] RLS present on every table (verify.sql asserts)
- [x] No `to anon` policy anywhere (verify.sql asserts)
- [x] verify.sql + rollback.sql included
- [x] rls-review.md + performance-review.md + contract-tests.md included

**§6 note (downloads):** every offline download is recorded per
(user, entity_type, entity_id). Because rows are own-row RLS'd, the member sees
their own device history; the row set is also the re-validation audit surface —
when a member loses `resources.view` (role revoked, minor status change), a
server-side job walks `downloads` to issue cache-invalidation pushes. That job
runs service-role (bypasses RLS); no client-visible cross-user policy exists.
