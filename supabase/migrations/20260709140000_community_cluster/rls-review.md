# RLS review — community cluster

**Posture:** RLS enabled on all 10 tables; no `to anon` policy exists anywhere →
anon reads/writes nothing (§6 acceptance).

| Table | anon | authenticated |
|---|---|---|
| posts | ∅ | select visible w/ `feed.view`; select own always; insert own w/ `feed.post`; update own (not removed; status/pinned trigger-guarded); delete own; `feed.moderate` all |
| comments | ∅ | select visible w/ `feed.view`; select own always; insert/delete own w/ `feed.post`; `feed.moderate` all |
| reactions | ∅ | select w/ `feed.view`; insert/delete own w/ `feed.post`; `feed.moderate` all |
| bookmarks | ∅ | select/insert/delete OWN ROW only (insert gated on `feed.post`) — private reading list |
| mentions | ∅ | select if mentioned or `feed.view`; insert w/ `feed.post` + author of carrying post/comment; `feed.moderate` all |
| hashtags | ∅ | select if member; insert w/ `feed.post`; `feed.moderate` all |
| post_hashtags | ∅ | select if member; write on OWN post w/ `feed.post`; `feed.moderate` all |
| polls / poll_options | ∅ | select if member; write via ownership of carrying post w/ `feed.post`; `feed.moderate` all |
| poll_votes | ∅ | select if member; insert/update own row while poll open; PK enforces vote-once |

**Minors (§6):**
- `trg_posts_minor_gate` + `trg_comments_minor_gate` force minors' content to
  `moderation_status = 'pending'` at INSERT, server-side; the `feed.view`
  select policy hides pending rows from everyone except the author and
  `feed.moderate` — a minor's post is never publicly visible before an adult
  (officer+, per identity seed: `feed.moderate` at rank ≥ 40) approves it.
- The gate fn is `security definer` with pinned `search_path` so the
  `profiles.is_minor` read cannot be blocked by directory privacy (minors are
  `directory_private = true` by default) — the gate works even when the
  inserting session cannot see the profile row.
- Reactions/bookmarks by minors carry no free text and follow the normal rules.
- Client must be tolerant: a minor's insert succeeds but returns a `pending`
  row (visible to them via `posts_select_own` / `comments_select_own`).

**Escalation paths checked:**
- Column escalation: RLS alone would let an author UPDATE
  `moderation_status = 'visible'` on their own pending post;
  `fn_posts_guard_update` closes this (raises unless `feed.moderate`). The
  same path on comments is closed structurally: no author-update policy exists
  on comments at all (delete + repost instead).
- Impersonation: every own-row `with check` pins `author_id`/`user_id` to
  `auth.uid()`; mentions/post_hashtags/polls additionally verify ownership of
  the carrying content via `exists` subqueries, so nobody attaches artifacts to
  someone else's post.
- Definer surface: two new `security definer` fns, both trigger-only, both
  pinned to `search_path = public`, both reading only profiles/permission
  tables; neither is callable to any useful effect outside its trigger.
- Removed-content lockout: `posts_update_own` excludes `removed` rows — an
  author cannot edit-away evidence after moderation; `posts_delete_own` still
  lets them delete (accepted: moderation workflows needing retention should
  copy into a moderation-log table, tracked for a later package).

**Residual risk / notes:**
- `poll_votes` are member-readable (open voting). If secret ballots are ever
  needed, replace with own-row select + a definer tally fn.
- `hashtags` is a shared dictionary: any `feed.post` holder can mint tags;
  offensive tags are prunable via `feed.moderate` (delete cascades from
  post_hashtags).
- Polymorphic select policies do NOT re-check visibility of the parent entity
  (e.g. comments on a `song` are visible to `feed.view` even if the songs
  domain later restricts a song row). Each future domain must confirm its
  entity visibility is no narrower than `feed.view`, or add an entity-aware
  policy extension in its own package — flagged for those reviews.
