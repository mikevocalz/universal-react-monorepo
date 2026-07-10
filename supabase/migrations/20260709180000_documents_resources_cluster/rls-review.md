# RLS review — documents & resources cluster

**Posture:** RLS enabled on all 5 tables; no `to anon` policy exists anywhere →
anon reads/writes nothing (§6 acceptance). `authenticated` grants are explicit
per table.

| Table | anon | authenticated |
|---|---|---|
| resource_folders | ∅ | select `resources.view`; all writes `resources.upload` |
| resource_items | ∅ | select `resources.view`; all writes `resources.upload` |
| documents | ∅ | select `resources.view`; all writes `resources.upload` |
| downloads | ∅ | select/insert/delete own row only; NO update |
| favorites | ∅ | select/insert/delete own row only; NO update |

**Notes:**
- Library surfaces gate on `resources.view` (rank ≥ 20 via role_permissions
  seed) rather than bare `fn_is_member` — visitors/guests see nothing, and the
  permission can later be narrowed per-role without a schema change.
- `resources.upload` write policies use `for all` with matching
  `using`/`with check`, mirroring `guardians_write_admin` in the baseline. The
  `for all` policy also grants uploaders select, which is subsumed by the view
  policy — harmless overlap, same shape as the pattern package.
- `resource_items.path` / `documents.pdf_path` point into a **private** storage
  bucket. RLS here gates metadata only; the storage bucket needs its own
  storage.objects policies keyed to the same permissions (tracked for the
  storage-policies package — do not create a public bucket).
- `downloads` doubles as the §6 re-validation audit surface. Cross-user reads
  are deliberately impossible from the client; the revocation sweep runs
  service-role (bypasses RLS). Rows are immutable (no update policy) so a
  client cannot rewrite its download history; re-download is delete+insert.
- `song_id` / `media_item_id` are soft refs without FKs (clusters not yet
  applied); RLS on the *referenced* entities still applies when the app
  resolves them — no data leaks through the soft ref itself, it is an opaque
  uuid.

**Escalation paths checked:** all predicates go through the baseline's
`security definer` helpers with pinned `search_path`. `with check` on the
own-row insert policies pins `user_id = auth.uid()` — a member cannot forge
downloads/favorites for another user. `uploaded_by`/`updated_by` are FK'd to
profiles but not pinned to `auth.uid()` by policy — an uploader could attribute
an upload to someone else; acceptable for a trusted director+ cohort now,
tighten with a `with check (uploaded_by = auth.uid())` column guard if upload
rights ever widen (tracked).

**Residual risk:** `organization_id` on folders/items/documents is not checked
against the caller's org — acceptable single-org now, same posture as the
baseline's profile self-update note; multi-org needs an org-match predicate.
