# Score cluster (§11.1) — plan

**Scope:** licenses, score_files, score_versions, score_parts, part_mappings,
member_assignments, practice_sessions, practice_events, score_annotations,
score_bookmarks, director_notes, repertoire_folders, folder_songs, access_logs.

**Licensing posture (§6/§11.1, binding):**
- `score_files` (raw MusicXML/MXL/PDF paths) gets RLS enabled and **zero client
  policies** — no anon/authenticated path exists; only the trusted server tier
  (service role, which bypasses RLS) touches raw files. Raw scores never leave
  the server, structurally.
- Clients read only DERIVED artifacts (`score_versions`/`score_parts`), gated by
  `fn_can_access_score` (assignment- and publish-gated).
- Every score access writes `access_logs`; insert-own only, read = analytics.

**Phasing:** depends on identity baseline + music cluster (song/song_version FKs
are nullable to keep apply order flexible). Idempotent; greenfield.

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients
- [x] RLS present on every table (verify.sql asserts; score_files asserts ZERO policies)
- [x] verify.sql + rollback.sql included
- [x] License/score tables reviewed against §6 licensing bullets (rls-review.md)
