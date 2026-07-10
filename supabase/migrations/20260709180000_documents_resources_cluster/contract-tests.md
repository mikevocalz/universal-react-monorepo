# Contract tests — documents & resources cluster

**DB-side matrix (runs at provisioning, once the sos-inspires project exists;
automate as psql script in `supabase/seed/rls-contract.sql`):**

1. Anon: `select * from resource_items` → 0 rows; same for resource_folders,
   documents, downloads, favorites.
2. Member (rank 20, has `resources.view`) lists folders/items/documents →
   rows visible.
3. Member tries `insert into resource_items` → rejected (no
   `resources.upload`).
4. Director (rank 50) inserts folder + item + document → accepted.
5. Member inserts a download row with `user_id = self` → accepted; with
   `user_id = <other member>` → rejected by `with check`.
6. Member A selects downloads → sees only own rows even after B has rows.
7. Member updates own download row (`set device_label = 'x'`) → 0 rows
   affected (no UPDATE policy — immutable ledger).
8. Member favorites a song (`entity_type='song'`), unfavorites it (delete own
   row) → both accepted; deleting another user's favorite → 0 rows affected.
9. `insert into resource_items (..., kind => 'bogus')` → fails 23514 (check
   constraint); same for documents.category and downloads/favorites
   entity_type.
10. Deleting a folder cascades its items; the item's soft `song_id` ref
    dangles harmlessly (no FK) — app-side resolution returns null.
11. verify.sql returns all-true.

**Pairing note:** the TS permission resolver (`@sos/app/permissions`) must map
the Resources tab's read gate to `resources.view` and upload affordances to
`resources.upload` — the same keys these policies consume. Covered by
`packages/testing/permissions.test.ts` alongside the baseline matrix.
