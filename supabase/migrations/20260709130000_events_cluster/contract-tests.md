# Contract tests — events cluster

**DB-side matrix (runs once the sos-inspires project is provisioned; automate
as psql script in `supabase/seed/rls-contract.sql` alongside the identity
matrix — blocked on project creation):**

1. Anon: `select * from events` → 0 rows, even with `is_public = true` rows
   seeded (no anon policy exists).
2. Authenticated non-member (rank < 20, e.g. `visitor`): selects events → sees
   ONLY `is_public = true` rows.
3. Member: selects events → sees all org events (public and private).
4. Member inserts an event → rejected (`events.manage` required).
5. Director (`events.manage`): insert / update / delete an event → accepted.
6. Member A inserts rsvp with `user_id = A` and status `going` → accepted
   (member rank grants `events.rsvp`); re-insert same (event, A) → PK violation.
7. Member A inserts rsvp with `user_id = B` → rejected (`with check` pins own
   row). Member A updates B's rsvp → 0 rows affected.
8. Member A selects rsvps → sees only own rows; director selects rsvps for the
   event → sees all rows.
9. Member (no `attendance.view`) selects attendance → sees only own row(s);
   section_leader (`attendance.view`) → sees full roster; member inserts an
   attendance row → rejected; director (`attendance.manage`) checks member in
   with `method = 'qr'` → accepted.
10. Member selects event_resources → visible; member inserts a resource →
    rejected; director → accepted. `kind = 'video'` insert → check-constraint
    violation.
11. Update an event row → `updated_at` advances (touch trigger).
12. verify.sql returns all-true.

**Client-side pairing:** the TS resolver matrix in
`packages/testing/permissions.test.ts` must keep `events.rsvp` at member rank
and `events.manage` / `attendance.manage` at director rank — scenarios 4–9
encode the same boundary DB-side.
