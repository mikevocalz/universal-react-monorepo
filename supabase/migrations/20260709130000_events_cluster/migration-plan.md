# Events cluster — plan (§10: Plan → Prove → Apply → Verify → Rollback-ready)

**Scope:** events (incl. director-facing fields + `is_public` www flag), rsvps,
attendance (QR/manual check-in), event_resources. Deny-by-default RLS on all
four tables; policies via identity-baseline helper fns.

**Why now:** first domain package on top of the identity baseline; rehearsal /
performance logistics is the app's core loop, and rsvps/attendance feed later
analytics + notification domains.

**Depends on:** `20260709120000_identity_baseline` — FKs to organizations /
profiles, and `fn_is_member` / `fn_has_permission` used in every policy.
`events.rsvp`, `events.manage`, `attendance.view`, `attendance.manage` are
already seeded there.

**Phasing:** single package — greenfield, no existing clients. Idempotent
(`if not exists` / `create or replace` / `drop policy if exists`) so re-apply
is safe.

**Deferred (tracked, not in this package):**
- RSVP aggregate counts for regular members ("12 going") — a `security definer`
  counting fn in a later package; raw rsvps rows stay own-row + `events.manage`.
- Public www surface reads `is_public` events server-side (service key / RSC),
  never via an anon RLS grant.

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients (additive package)
- [x] RLS present on every table (verify.sql asserts)
- [x] No `to anon` policy anywhere (verify.sql asserts)
- [x] verify.sql + rollback.sql included
- [x] rls-review.md + performance-review.md + contract-tests.md included
- [x] down.sql drops nothing owned by other packages

**Minor-handling (§6):** rsvps are own-row-visible only, so minors' attendance
intent never leaks to general members; attendance rows are gated behind
`attendance.view` (leadership). `director_notes` rides the same member/manage
policies — see rls-review.md.
