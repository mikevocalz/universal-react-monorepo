# Performance review — music cluster

**Indexes (each justified):**

- `idx_songs_org_title (organization_id, title)` — the library screen is
  "list this org's songs alphabetically (optionally filtered by title
  prefix)". Equality on the leading `organization_id` + ordered scan on
  `title` serves both the list and search-as-you-type without a Sort node.
  Single-org today, but the FK column would need an index anyway (org filter
  in every query); the composite makes it do double duty.
- `idx_song_parts_version_sort (song_version_id, sort)` — the part picker
  fetches all parts of one version ordered by `sort` on every song-detail
  open (hot path). The composite returns rows pre-ordered; without it every
  open is a seq-scan-plus-sort as the parts table grows (8 parts × versions ×
  songs). Also covers the FK for cascade deletes from `song_versions`.
- `idx_practice_progress_version (song_version_id)` — the PK is
  `(user_id, song_version_id)`, whose leading column serves "my progress
  across songs" but NOT "everyone's progress on this song" (section-leader /
  director readiness roster — the `attendance.view` read path). This index
  serves that reverse lookup and the FK cascade from `song_versions`.
- `uq_song_versions_current (song_id) where is_current` — primarily an
  integrity constraint (at most one current version per song); as a partial
  index it also makes "get the current version of song X" an index hit. Tiny
  (one entry per song).

**FK indexes deferred (documented):** `song_versions(song_id)`,
`sheet_music(song_version_id)`, `practice_tracks(song_version_id)`,
`rehearsal_recordings(rehearsal_id)`, `rehearsals(organization_id, held_at
desc)`. Per-song child sets are single-digit rows and rehearsal volume is
~2/week; cascade-delete scans and list queries are trivially cheap at this
cardinality. Add `rehearsals(organization_id, held_at desc)` first if the
rehearsal-history screen slows (revisit at ~5k rows in pg_stat_statements).

**Policy overhead:** every select policy calls `fn_has_permission` /
`fn_is_member` (STABLE, security definer) — cached per statement, backed by
the tiny role tables (9 roles / 17 permissions), same posture as the identity
baseline. `practice_progress_select_scoped` short-circuits on
`user_id = auth.uid()` (PK-leading column) before the fn call.

**Trigger:** `trg_songs_touch` fires on song updates only (rare,
director-driven). No hot-path writes.
