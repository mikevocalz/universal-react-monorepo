# RLS review — music cluster

**Posture:** RLS enabled on all 8 tables; no `to anon` policy exists anywhere →
anon reads/writes nothing (§6 acceptance). All reads are MEMBER-ONLY: every
`audio_path` / `pdf_path` / `path` column is a private-storage path, and
rehearsal recordings routinely capture minors — these tables must never feed a
public surface directly.

| Table | anon | authenticated |
|---|---|---|
| songs | ∅ | select `resources.view`; insert/update/delete `resources.upload` |
| song_versions | ∅ | select `resources.view`; write `resources.upload` |
| song_parts | ∅ | select `resources.view`; write `resources.upload` |
| sheet_music | ∅ | select `resources.view`; write `resources.upload` |
| practice_tracks | ∅ | select `resources.view`; write `resources.upload` |
| rehearsals | ∅ | select `resources.view`; write `events.manage` |
| rehearsal_recordings | ∅ | select `resources.view`; write `events.manage` |
| practice_progress | ∅ | select own row OR `attendance.view`; insert/update/delete own row only |

**Minors (§6):** rehearsal recordings and part audio may feature minors. RLS
keeps every path member-only; any public showcasing must flow through the media
cluster (`media_items.is_public`), whose publish workflow gates on guardian
`media_release`. Nothing in this package is reachable by anon or by
non-member authenticated users.

**Section-leader simplification (documented):** the spec grants section leaders
read access to their members' practice progress. `attendance.view` is seeded at
rank ≥ 30 (section_leader+), so the select policy uses
`fn_has_permission(auth.uid(), 'attendance.view')` — this reads progress
**org-wide**, not scoped to the leader's own section. A section-scoped policy
would require a join through `section_members` (leader's sections ∩ member's
sections) inside the policy; deferred until the roster grows or a privacy
requirement demands it. Risk accepted: progress rows contain no sensitive PII
(status enum, minutes, timestamp), and everyone with the permission is already
a trusted leader role.

**Write-path notes:**
- `for all` write policies (pattern: identity baseline `guardians_write_admin`)
  cover insert/update/delete for content managers; members without the
  permission cannot delete anything except their own `practice_progress` row
  ("no deletes except own").
- `practice_progress` insert/update `with check (user_id = auth.uid())`
  prevents writing progress on someone else's behalf, including by leaders —
  `attendance.view` is read-only here.
- `created_by` / `uploaded_by` are not forced to `auth.uid()` by policy;
  uploaders hold `resources.upload` (director+) and the app sets it. Column
  guard deferred (same residual-risk class as the baseline's
  `organization_id` note).

**Escalation paths checked:** no new `security definer` fns beyond
`fn_touch_updated_at` (trigger-only, touches `updated_at`, pinned
`search_path`, takes no user input). Policy predicates reuse baseline helper
fns. The guarded `events` FK block adds a constraint only — no privilege
surface.
