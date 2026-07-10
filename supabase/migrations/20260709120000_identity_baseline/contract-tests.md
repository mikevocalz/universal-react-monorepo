# Contract tests — identity baseline

**Client-side matrix (runs in CI now):** `packages/testing/permissions.test.ts`
asserts the TS resolver (`@sos/app/permissions`) against the same matrix the
SQL seed encodes — member/section_leader/officer/director/admin × all
permissions. The SQL seed and MIN_RANK table must stay in lockstep; the test
file documents that pairing.

**DB-side matrix (runs once the project exists):**
1. Anon: `select * from profiles` → 0 rows (not error-free data).
2. Member A reads member B's non-private profile → row visible.
3. Member A reads minor C's profile → NOT visible (directory_private).
4. Minor C reads own profile → visible.
5. Member tries `insert into member_roles` → rejected.
6. Admin grants role via member_roles → accepted.
7. verify.sql returns all-true.

Automate as psql script in `supabase/seed/rls-contract.sql` when the
sos-inspires project is provisioned (blocked on project creation).
