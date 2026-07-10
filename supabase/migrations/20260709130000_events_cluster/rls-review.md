# RLS review — events cluster

**Posture:** RLS enabled on all 4 tables; no `to anon` policy exists anywhere →
anon reads/writes nothing (§6 acceptance). `is_public` widens *authenticated*
select only; the public www site must read public events server-side.

| Table | anon | authenticated |
|---|---|---|
| events | ∅ | select if member OR `is_public`; insert/update/delete `events.manage` |
| rsvps | ∅ | select own row; select all `events.manage`; insert/update own row gated on `events.rsvp` |
| attendance | ∅ | select own row or `attendance.view`; all writes `attendance.manage` |
| event_resources | ∅ | select if member; write `events.manage` |

**Minors (§6):**
- rsvps are own-row-visible → a minor's attendance *intent* is never visible to
  peers, only to `events.manage` holders (director+).
- attendance rows require `attendance.view` (section_leader+) — appropriate
  adult-supervision surface; general members cannot enumerate who was where.
- `is_public` events expose only the events row (title/venue/time) — never
  rsvps, attendance, or resources; nothing joins back to profiles. Media of
  minors at public events is governed by `guardians.media_release` in the media
  domain, not here.

**Escalation paths checked:**
- All policy predicates reuse the identity-baseline `security definer` fns with
  pinned `search_path` — no new definer surface added by this package.
- `rsvps_insert_own`/`rsvps_update_own` pin `user_id = auth.uid()` in both
  `using` and `with check` → nobody can RSVP (or edit an RSVP) for someone else,
  including `events.manage` holders (they only *read* all rsvps).
- `attendance.recorded_by` is not forced to `auth.uid()` by policy; only
  `attendance.manage` holders can write at all, and contract test 8 covers
  honest attribution. Acceptable at this trust tier.
- `events_manage_all` allows editing `created_by`; low risk (audit field among
  director+), noted for a later audit-log domain.

**Residual risk:** an rsvps row cannot be deleted by its owner (only status can
be flipped to `declined`) — intentional: keeps history, avoids orphan-count
drift. `events.manage` cannot delete rsvps either; cascade on event delete is
the only removal path.
