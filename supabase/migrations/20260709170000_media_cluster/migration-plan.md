# Media cluster — plan (§10: Plan → Prove → Apply → Verify → Rollback-ready)

**Scope:** media_items, albums, album_items, playlists, playlist_items.
Deny-by-default RLS on every table; member reads via `media.view`, with
`is_public` rows additionally visible to any authenticated user (§6 gate —
see below). Personal playlists are owner-controlled with opt-in member
sharing.

**Why now:** depends only on the identity baseline (organizations, profiles,
helper fns), already applied. Independent of the music cluster — no FK either
direction.

**Storage decision (project):** media binaries live on **Bunny CDN** —
`path` stores a private-storage path OR a Bunny CDN id, and `bunny_video_id`
carries the Bunny Stream video GUID. No Supabase storage buckets are modeled
in this package.

**Phasing:** single package — greenfield, no existing clients to break.
Idempotent (`if not exists` / `drop policy if exists`) so re-apply is safe.

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients (media tables are new)
- [x] RLS present on every table (verify.sql asserts)
- [x] No `to anon` policy anywhere (verify.sql asserts)
- [x] verify.sql + rollback.sql included
- [x] rls-review.md + performance-review.md + contract-tests.md included

**Minor-handling (§6):** `is_public` may only be flipped true when every
FEATURED MINOR in the item has a guardian `media_release` on file. The DB
stores the flag; the gate is enforced in the **publish workflow** (there is no
per-person featuring join yet to express it as a constraint) — documented in
rls-review.md. Even when `is_public = true`, RLS exposes the row to
`authenticated` only; the public website reads through a service-role edge
function, never as anon.
