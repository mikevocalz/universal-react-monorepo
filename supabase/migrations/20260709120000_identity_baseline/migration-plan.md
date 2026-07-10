# Identity baseline — plan (§10: Plan → Prove → Apply → Verify → Rollback-ready)

**Scope:** organizations, profiles (incl. §6 minor-handling), guardians,
roles/permissions/member_roles, choir_sections/section_members. Deny-by-default
RLS everywhere; explicit policies for identity tables only.

**Why now:** every later domain FK-references these tables; RLS posture must be
deny-by-default from the first byte (§6).

**Phasing:** single package — no existing clients to break (greenfield).
Idempotent (`if not exists` / `create or replace`) so re-apply is safe.

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients (first migration)
- [x] RLS present on every table (verify.sql asserts)
- [x] verify.sql + rollback.sql included
- [x] rls-review.md + performance-review.md + contract-tests.md included

**Minor-handling (§6):** `dob` captured at registration; `is_minor` maintained
by trigger; minors get `directory_private = true` default; `guardians` row with
consent + media-release flags; feed posts route to moderation via flag read by
the feed domain (PROMPT-10).
