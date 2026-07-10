# Performance review — identity baseline

- Policy predicates call `fn_role_rank`/`fn_has_permission` (STABLE, security
  definer) — Postgres caches per-statement; role tables are tiny (9 roles,
  17 permissions). No measurable overhead at this cardinality.
- `member_roles` PK (user_id, role_key) serves both fn lookups; no extra index
  needed yet. Revisit when membership > ~10k rows (add covering index on
  role_permissions(permission_key, role_key) if fn_has_permission shows in
  pg_stat_statements).
- Trigger fires only on insert/update of dob or directory_private — no
  hot-path writes.
