# RLS review — community safety

| Table | anon | authenticated |
|---|---|---|
| reports | ∅ | insert own (member); select own; `feed.moderate` full triage |
| user_blocks | ∅ | own rows, all ops (blocker side only) |

Blocked-content filtering is client/query-side (feed queries exclude blocked
authors); the blocked user never learns they are blocked (no read path).
Duplicate reports per (reporter, entity) blocked by unique constraint.
