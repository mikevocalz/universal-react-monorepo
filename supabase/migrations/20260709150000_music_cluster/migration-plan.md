# Music cluster — plan (§10: Plan → Prove → Apply → Verify → Rollback-ready)

**Scope:** songs, song_versions, song_parts, sheet_music, practice_tracks,
rehearsals, rehearsal_recordings, practice_progress. Deny-by-default RLS on
every table; member-only reads via `resources.view` (§6 — audio/PDF paths are
private-storage paths and must never leak to anon).

**Why now:** the music library is the core member surface; depends only on the
identity baseline (organizations, profiles, roles/permissions helper fns) which
is already applied. The media cluster and feed reference nothing here.

**Phasing:** single package — greenfield, no existing clients to break.
Idempotent (`if not exists` / `create or replace` / `drop policy if exists`)
so re-apply is safe.

**Dependency note:** `rehearsals.event_id` is designed as an FK to `events`,
but the events cluster is not yet applied in this repo. The column ships as a
plain nullable uuid and the FK constraint is added by a guarded `do` block that
fires only when `public.events` exists — re-running this package after the
events cluster lands attaches the constraint (idempotence preserved).

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients (music tables are new)
- [x] RLS present on every table (verify.sql asserts)
- [x] No `to anon` policy anywhere (verify.sql asserts)
- [x] verify.sql + rollback.sql included
- [x] rls-review.md + performance-review.md + contract-tests.md included
- [x] Cross-package dependency (events FK) handled without hard failure

**Minor-handling (§6):** all song/rehearsal audio, sheet PDFs, and rehearsal
recordings live in private storage; RLS keeps every path member-only, so
recordings that may feature minors never reach anon. Public showcasing goes
through the media cluster's release-gated pipeline, not through these tables.
