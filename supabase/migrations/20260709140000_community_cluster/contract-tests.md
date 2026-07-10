# Contract tests — community cluster

**DB-side matrix (runs once the sos-inspires project is provisioned; automate
as psql script in `supabase/seed/rls-contract.sql` alongside the identity and
events matrices — blocked on project creation):**

1. Anon: `select * from posts` (and comments/reactions/bookmarks/polls) →
   0 rows everywhere (no anon policy).
2. Member A (`feed.post`) inserts a post with `author_id = A` → accepted,
   `moderation_status = 'visible'`; insert with `author_id = B` → rejected.
3. Member B (`feed.view`) selects posts → sees A's visible post.
4. MINOR M (profiles.is_minor via dob trigger) inserts a post — even sending
   `moderation_status = 'visible'` explicitly → row lands as `'pending'`
   (trigger overrides client). Member B does NOT see it; M sees own row;
   officer (`feed.moderate`) sees it.
5. Officer updates M's post to `moderation_status = 'visible'` → accepted;
   now Member B sees it. Member A tries to set own post to `pinned = true` →
   exception from `trg_posts_guard_update`.
6. Author A updates own post body → accepted, `updated_at` advances; A updates
   B's post → 0 rows. Officer sets A's post `'removed'` → A can still SELECT it
   (own) but can no longer UPDATE it.
7. Same comment thread on two entity types: comment on `('post', <id>)` and on
   `('event', <id>)` both land in `comments` and both return via
   `idx_comments_entity` filters — §3.1 single-table check.
8. Comment with `entity_type = 'playlist'` → check-constraint violation.
9. Member A reacts twice with the same `reaction_key` to the same entity → PK
   violation; different `reaction_key` → accepted. A deletes own reaction →
   accepted; A deletes B's reaction → 0 rows.
10. Member A bookmarks an entity; Member B `select * from bookmarks` → does NOT
    see A's row (own-row-only); A sees it.
11. Mention: A inserts a mention on A's own post → accepted; on B's post →
    rejected; mention with BOTH comment_id and post_id (or neither) →
    check-constraint violation. Mentioned user C selects mentions → sees row.
12. Hashtags: A (feed.post) inserts tag + links it to own post → accepted;
    links a tag to B's post → rejected.
13. Polls: A creates poll on own post + 2 options → accepted; on B's post →
    rejected. Second poll on the same post → unique violation.
14. Votes: member B votes → accepted; votes again → PK violation; B updates own
    vote to the other option → accepted; after `closes_at` passes → insert and
    update both rejected. Non-member visitor votes → rejected.
15. verify.sql returns all-true.

**Client-side pairing:** `packages/testing/permissions.test.ts` must keep
`feed.view`/`feed.post` at member rank and `feed.moderate` at officer rank —
scenarios 2–5 encode the same boundary DB-side. The §6 pending-state UX
(scenario 4) must be handled by the feed client: own pending posts render with
an "awaiting approval" badge.
