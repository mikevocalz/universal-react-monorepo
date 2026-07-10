# RLS review — media cluster

**Posture:** RLS enabled on all 5 tables; no `to anon` policy exists anywhere →
anon reads/writes nothing (§6 acceptance). `is_public` widens visibility to
**any authenticated user only** — the public website consumes published media
through a service-role edge function, keeping the anon role at zero grants.

| Table | anon | authenticated |
|---|---|---|
| media_items | ∅ | select `media.view` OR `is_public`; insert/update/delete `media.upload` |
| albums | ∅ | select `media.view`; write `media.upload` |
| album_items | ∅ | select `media.view`; write `media.upload` |
| playlists | ∅ | owner: full control; members: select where `is_shared` |
| playlist_items | ∅ | select if parent playlist visible (owner OR shared+member); write owner only |

**Minors / media_release (§6):** `media_items.is_public` may be set true only
when **every featured minor** in the item has a guardian `media_release` on
file (guardians table, identity baseline). This package has no per-person
"featured in" join table, so the invariant **cannot be expressed as a DB
constraint here — it is enforced in the publish workflow** (the edge function /
admin UI that flips `is_public` must check the release flags first). This is a
documented, deliberate simplification; if a `media_item_people` join is added
later, promote the check to a trigger. Defense in depth today:
1. `is_public` defaults false (verify.sql asserts) — nothing is born public;
2. only `media.upload` holders (director+, rank ≥ 50) can flip it;
3. even public rows stop at `authenticated` — anon sees nothing at the DB.

**Playlist-follows-parent pattern:** `playlist_items` policies use
`exists (... from playlists ...)` — the subquery itself runs under `playlists`
RLS for the querying user, so item visibility can never exceed playlist
visibility (owner sees own via `playlists_owner_all`; members see shared via
`playlists_select_shared`). No recursion risk: `playlists` policies never
reference `playlist_items`.

**Write-path notes:**
- Shared playlists are **read-only** to non-owners: `playlists_select_shared`
  is select-only, and `playlist_items_owner_write` requires ownership of the
  parent — a member can browse a shared playlist but not edit it.
- A member can reference any media_item id in their own playlist_items even
  if they cannot see it (FK insert does not require select on the target);
  harmless — reading it back is still blocked by media_items RLS.
- `created_by` not forced to `auth.uid()` by policy; writers hold
  `media.upload` (director+). Same residual-risk class as the baseline's
  `organization_id` note.

**Escalation paths checked:** no new functions in this package; policies reuse
the baseline `security definer` helpers with pinned `search_path`. Bunny CDN
ids in `path` / `bunny_video_id` are opaque tokens — actual playback of
non-public video should use Bunny signed URLs issued by the app layer, so a
leaked row id alone does not grant stream access.
