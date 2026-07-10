# Performance review — media cluster

**Indexes (each justified):**

- `idx_media_items_org_collection_recorded (organization_id, collection,
  recorded_at desc)` — the gallery's primary query shape is "this org's
  items in collection X, newest first" (and, with `collection is null`
  skipped, "all items newest first" still uses the org prefix). Equality on
  `organization_id` + equality on `collection` + descending order on
  `recorded_at` lets the paginated gallery read pre-sorted index tuples with
  no Sort node — this matters because media_items is the one table in the
  package expected to grow into the thousands (years of performances ×
  photos). The `desc` keyword matches the display order exactly, enabling
  forward index scans for keyset pagination.
- `idx_playlist_items_playlist_sort (playlist_id, sort)` — opening a playlist
  fetches its items ordered by `sort`; the PK `(playlist_id, media_item_id)`
  serves the equality but returns rows in media_item_id order, forcing a Sort
  on every open. This composite returns them pre-ordered and also serves the
  FK cascade from `playlists`. Duplication with the PK's leading column is
  accepted: rows are tiny and playlist opens are a hot member-facing path.

**Indexes deferred (documented):** `album_items(album_id, sort)` — albums are
staff-curated and few (tens), each with tens of items; a sort node over that
is negligible. Add the mirror composite if album count grows. Partial index
`media_items(organization_id) where is_public` for the authenticated public
gallery — defer until the public surface reads from the DB via authenticated
sessions rather than the service-role edge function. FK index
`playlist_items(media_item_id)` / `album_items(media_item_id)` — needed only
for fast cascade when a media_item is deleted; deletes are rare admin ops.

**Policy overhead:**
- `media_items_select_scoped` puts the cheap boolean `is_public` first,
  short-circuiting before the `fn_has_permission` call for public rows.
- The `playlist_items` exists-subquery does a PK point lookup into
  `playlists` per row, and that inner scan re-evaluates playlists RLS
  (helper fns are STABLE → cached per statement). Playlists per user are
  few; fine at this scale. If shared-playlist browsing ever shows up in
  pg_stat_statements, replace the exists with a
  `security definer fn_can_see_playlist(uuid, uuid)` to flatten the check.
- All other policies are the same tiny-role-table fn calls as the identity
  baseline; no measurable overhead at this cardinality.

**No triggers** in this package; media_items has no updated_at (immutable
publish records; edits are rare admin ops via `media.upload`).
