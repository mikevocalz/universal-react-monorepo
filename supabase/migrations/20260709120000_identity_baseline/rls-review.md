# RLS review — identity baseline

**Posture:** RLS enabled on all 9 tables; no `to anon` policy exists anywhere →
anon reads/writes nothing (§6 acceptance). `authenticated` grants are explicit
per table.

| Table | anon | authenticated |
|---|---|---|
| organizations | ∅ | select if member |
| profiles | ∅ | select self; select directory rows where `not directory_private`; insert/update self |
| guardians | ∅ | select self-linked or `members.manage`; write `members.manage` |
| roles / permissions / role_permissions | ∅ | select if member (UI gating needs it) |
| member_roles | ∅ | select self; write `roles.manage` |
| choir_sections / section_members | ∅ | select if member |

**Minors (§6):** trigger forces `directory_private = true` when `dob` < 18y —
the directory policy then hides the row from other members; self-read remains.
Guardian contact/consent readable only by the member and `members.manage`.
Media-release flag lives on guardians and is respected by media surfaces (later
domains must join against it — noted for PROMPT-10/11 reviews).

**Escalation paths checked:** helper fns are `security definer` with pinned
`search_path`; they read only role tables. `profiles_update_self` cannot flip
`is_minor`/`directory_private` for minors (trigger reasserts on update of dob or
directory_private). Role grants require `roles.manage` (admin+).

**Residual risk:** `with check` on profile self-update permits changing
`organization_id` — acceptable single-org now; multi-org needs a column guard
(tracked for the organizations domain migration).
