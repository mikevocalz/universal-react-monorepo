# Performance review — score cluster

Indexes and their justification:
- `idx_score_parts_version (score_version_id, sort)` — reader loads all parts
  of one version ordered; matches the only hot query shape.
- `idx_assignments_user (user_id)` / `idx_assignments_section (section_id)` —
  both sides of `fn_can_access_score`'s OR; the fn runs inside every
  score_versions/parts policy check, so these are the cluster's hottest paths.
- `idx_practice_sessions_user (user_id, started_at desc)` — practice history
  screen + streak math read latest-first per member.
- `idx_access_logs_version (score_version_id, at desc)` — per-score audit view
  (license reporting) reads newest-first per version.

`fn_can_access_score` is STABLE so Postgres evaluates it once per row set with
cached plans; at choir scale (≲200 members, ≲500 scores) policy overhead is
negligible. If assignments grow section-heavy, consider a materialized member→
version access view — deferred until pg_stat_statements says so.

practice_events is append-heavy (every loop/tempo change); no index beyond the
PK + session FK is justified until P3 analytics defines its query shapes.
