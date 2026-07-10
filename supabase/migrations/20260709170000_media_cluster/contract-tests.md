# Contract tests — media cluster

**DB-side matrix (runs at provisioning, like the identity baseline —
automate as psql script in `supabase/seed/rls-contract.sql` once the
sos-inspires project exists; each scenario runs in a rolled-back transaction
with seeded auth users):**

1. Anon: `select * from media_items` → 0 rows, **including rows with
   `is_public = true`** (public consumption is service-role only).
2. Authenticated non-member (rank < 20, no `media.view`): sees ONLY
   `is_public = true` media_items; albums/album_items → 0 rows.
3. Member (rank 20, `media.view`): sees all media_items (public and
   private), all albums and album_items.
4. Member: `insert into media_items ...` → rejected (`media.upload` is
   rank ≥ 50); Director → accepted, and the row lands with
   `is_public = false`, `featured = false` (defaults).
5. §6 publish gate (workflow-level, asserted here as a seed invariant):
   flipping `is_public = true` on an item featuring a seeded minor WITHOUT a
   guardian `media_release` must be rejected by the publish edge function —
   the DB accepts the update for `media.upload` holders, so this scenario
   exercises the workflow, not RLS (see rls-review.md).
6. Invalid kind: `kind = 'document'` → rejected by check constraint.
7. Duplicate junction rows: inserting the same `(album_id, media_item_id)` or
   `(playlist_id, media_item_id)` twice → rejected by PK.
8. Member A: create playlist (owner_id = A) → accepted; insert into
   `playlists` with `owner_id = B` → rejected (`with check`).
9. Member A adds/reorders/deletes items in own playlist → accepted; deletes
   own playlist → accepted, items cascade.
10. Member B: `select` A's playlist with `is_shared = false` → 0 rows; A's
    items → 0 rows (parent-visibility exists-check).
11. A flips `is_shared = true` → B can now select the playlist AND its
    items, but B's `insert into playlist_items` / `update` / `delete` on it
    → rejected (owner-only write).
12. Authenticated non-member: shared playlists → 0 rows
    (`fn_is_member` gate in `playlists_select_shared`).
13. Director deletes a media_item → album_items / playlist_items referencing
    it cascade; no orphans remain.
14. verify.sql returns all-true.

**Pairing note:** scenarios 2–4 mirror the `media.view` / `media.upload`
role→permission seed from the identity baseline; if `MIN_RANK` in
`packages/app/permissions` changes, this matrix and the SQL seed must move in
lockstep (same rule as `packages/testing/permissions.test.ts`).
