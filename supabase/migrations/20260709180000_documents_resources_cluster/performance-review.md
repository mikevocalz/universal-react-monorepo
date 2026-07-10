# Performance review — documents & resources cluster

**Indexes created (each justified):**

- `idx_resource_items_folder_title (folder_id, title)` — the library UI's one
  hot query is "list items in this folder, alphabetized". The composite serves
  the FK filter *and* returns rows in display order (index scan, no sort node).
  Also covers the FK's delete-cascade lookup from resource_folders.
- `idx_documents_org_category (organization_id, category)` — the Documents tab
  renders per-category groups for the org. Composite matches the exact
  predicate; category alone would be near-useless (6 distinct values), org
  leading column keeps it selective and multi-org-ready.
- `idx_favorites_user_type (user_id, entity_type)` — "my favorite resources /
  events / songs" filters by both PK-prefix columns; the PK
  (user_id, entity_type, entity_id) already has this prefix, so this index is
  technically redundant with the PK btree. It is kept per spec as the explicit
  contract for the query shape; if bloat matters later, drop it and rely on the
  PK prefix (noted so the drop is a known-safe optimization).

**Indexes deliberately NOT created:**

- `resource_folders(parent_id)` — folder trees are tens of rows per org; a seq
  scan is cheaper than index maintenance. Revisit if folder count > ~1k.
- `downloads` beyond its PK — both access paths (own-row RLS select, and the
  service-role revocation sweep by user) are served by the
  (user_id, entity_type, entity_id) PK prefix.
- `resource_items(organization_id)` — items are always reached through a
  folder; no direct org-wide item query exists in the app contract yet.

**RLS cost:** policy predicates call `fn_has_permission` (STABLE, security
definer) — cached per statement, role tables tiny (see baseline review). The
own-row policies on downloads/favorites are a PK-prefix equality — index-backed
and O(log n).

**Triggers:** `fn_resources_touch` fires only on UPDATE of resource_items /
documents — cold paths (metadata edits), no hot-path write amplification.
