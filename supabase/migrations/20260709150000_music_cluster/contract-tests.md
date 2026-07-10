# Contract tests — music cluster

**DB-side matrix (runs at provisioning, like the identity baseline —
automate as psql script in `supabase/seed/rls-contract.sql` once the
sos-inspires project exists; each scenario runs in a rolled-back transaction
with seeded auth users):**

1. Anon: `select * from songs` → 0 rows (RLS silence, not error).
2. Anon: `select * from rehearsal_recordings` → 0 rows (§6: recording paths
   never reach anon).
3. Member (rank 20): `select * from songs` / `song_parts` / `sheet_music` /
   `practice_tracks` / `rehearsals` / `rehearsal_recordings` → rows visible
   (`resources.view`).
4. Member: `insert into songs ...` → rejected (needs `resources.upload`,
   rank ≥ 50).
5. Director: insert song + version + parts + sheet + practice track →
   accepted; second version with `is_current = true` for the same song →
   rejected by `uq_song_versions_current` until the first is flipped false.
6. Member: `insert into rehearsals ...` → rejected; Director
   (`events.manage`) → accepted.
7. Member A: upsert own `practice_progress` row → accepted; update it →
   accepted; delete it → accepted ("no deletes except own").
8. Member A: `insert into practice_progress (user_id, ...) values (B, ...)`
   → rejected (`with check user_id = auth.uid()`).
9. Member A (no `attendance.view`): `select * from practice_progress` →
   only own rows.
10. Section leader (rank 30, `attendance.view`): `select * from
    practice_progress` → all rows visible (org-wide simplification per
    rls-review.md); attempt to UPDATE member A's row → rejected (read-only
    grant).
11. Invalid enum-ish values: `difficulty = 'expert'`, `part = 'drums'`,
    `kind = 'hologram'`, `status = 'done'` → each rejected by check
    constraint.
12. Delete a song as Director → versions/parts/sheet/tracks/progress cascade;
    no orphans (`select count(*) ... where song_id not in (select id from
    songs)` = 0).
13. verify.sql returns all-true (including FK-consistency check #7 both
    before and after the events cluster is applied).

**Pairing note:** scenarios 3–6 and 10 mirror the role→permission seed from
the identity baseline; if `MIN_RANK` in `packages/app/permissions` changes,
this matrix and the SQL seed must move in lockstep (same rule as
`packages/testing/permissions.test.ts`).
