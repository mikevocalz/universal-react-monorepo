# Performance review — community cluster

Every index, justified:

- `idx_posts_org_created (organization_id, created_at desc)` — the org-wide
  feed query ("latest posts for my org"), filter + newest-first order in one
  scan; also serves the organizations FK.
- `idx_posts_section_created (section_id, created_at desc)` — section feeds
  (`where section_id = ?`); NULL section rows (org-wide) are skipped by the
  filter, so the index stays useful even though most posts are org-wide. Also
  serves the choir_sections FK.
- `idx_comments_entity (entity_type, entity_id, created_at)` — THE polymorphic
  access path: "comments for this post/event/song ordered by time". Every
  comment read in the app goes through this composite; leading two columns also
  serve counts.
- `idx_reactions_entity (entity_type, entity_id)` — reaction chips per entity
  (counts + "did I react", the latter narrowed further by PK). PK leads with
  the same columns but is wider; kept anyway per spec since the 4-col PK index
  serves this prefix — NOTE: this index is redundant with the PK prefix and is
  created only because the spec pins it; drop candidate at first bloat review.
- `idx_bookmarks_user (user_id, created_at desc)` — "my bookmarks" screen; the
  PK leads on entity_type/entity_id and cannot serve user-side lookups. Also
  backs the own-row RLS predicate.
- `idx_mentions_user (mentioned_user_id, created_at desc)` — "my mentions"
  (notification inbox); no other index touches mentioned_user_id.
- `idx_post_hashtags_tag (tag)` — tag browsing ("all posts tagged #x"); the PK
  leads on post_id and serves the other direction (tags of a post).
- `idx_poll_options_poll (poll_id, sort)` — options are always fetched as "all
  options for poll X in order"; also the FK index for poll delete cascades.

Not indexed (deliberately):
- `posts.moderation_status` / `pinned` — always queried inside an
  org/section+created_at slice; partial index (`where pinned`) only if pinned
  rails grow past the feed page size.
- `comments.parent_comment_id` — threads are rendered from the full
  per-entity comment set (already index-served); revisit if deep-thread
  pagination ships.
- `poll_votes` — PK `(poll_id, user_id)` serves both tallying (prefix) and
  vote-once; `option_id` counts happen within a single poll's rows.
- `hashtags` — PK on tag is the only access path.

Policy overhead: `exists` ownership subqueries (mentions, post_hashtags, polls,
poll_options, poll_votes) are single-row PK lookups on posts/polls — O(1) per
row written; they run on writes only, never on feed reads. Feed reads use the
STABLE identity-baseline helpers (per-statement cached). Trigger cost: minor
gate is one PK lookup on profiles per authored insert; guard trigger is
comparison-only per post update. No hot-path concerns at choir scale (~10^2
users, ~10^4 posts/yr).
