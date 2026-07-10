# Global search FTS — plan

**Scope:** generated tsvector columns + GIN indexes on the §11 searchable
entities; `fn_global_search` (SECURITY INVOKER — RLS applies INSIDE every
branch, so the function can never return rows the caller can't read).

**Stop-the-line checklist:**
- [x] No data dropped · [x] no client breakage (additive)
- [x] RLS posture unchanged; INVOKER rights are the §14 enforcement mechanism
- [x] verify/rollback included · [x] reviews included
