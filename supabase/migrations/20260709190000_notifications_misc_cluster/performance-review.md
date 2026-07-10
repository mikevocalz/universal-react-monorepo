# Performance review — notifications & misc cluster

**Indexes created (each justified):**

- `idx_notifications_user_unread (user_id, created_at desc) WHERE read_at IS NULL`
  — **partial by design.** The two hot queries are the badge count
  ("unread for me") and the unread list, both filtered `read_at is null` and
  ordered newest-first. notifications is the highest-churn table in the schema
  and rows are read-mostly-once: the partial index stays tiny (only unread
  rows) no matter how large the historical table grows, keeps writes cheap
  (marking read *removes* the entry instead of updating it), and serves the
  ORDER BY directly via the desc key. A full index on the same columns would
  be ~50-100x larger for zero benefit on the hot path; the rare "full history"
  scroll paginates fine on the PK + own-row RLS.
- `idx_announcements_org_publish (organization_id, publish_at desc)` — the
  announcements feed is exactly "this org, published, newest first"; the
  composite serves the RLS `publish_at <= now()` range predicate and the sort
  in one index scan. Announcement volume is low, but this is the app's landing
  query — worth the index regardless.
- `idx_audit_logs_entity (entity_type, entity_id, created_at desc)` — the only
  read pattern is "history of this entity, newest first" from admin screens.
  audit_logs is append-only and unbounded; without this index every entity
  drill-down becomes a full-table scan. Leading on entity_type then entity_id
  matches the polymorphic key; created_at desc serves the timeline order.

**Indexes deliberately NOT created:**

- `notification_preferences` / `push_tokens` beyond PK/unique — own-row lookups
  hit the (user_id, ...) PK prefix or the unique token btree.
- `volunteer_assignments(user_id)` — "my assignments" currently scans; the
  unique (event_id, user_id, role_label) doesn't help a user-first lookup, but
  expected cardinality (tens of volunteers × tens of events) makes a seq scan
  free. Add `(user_id, event_id)` if roster size proves otherwise.
- `audit_logs(actor_id)` — "what did X do" is an occasional forensic query, not
  a UI path; run it ad hoc or add the index when the admin screen ships.
- `prayer_requests(organization_id, status)` — single-org, low volume; the feed
  reads recent rows and paginates on created_at via the PK. Revisit with the
  events/feed clusters if the prayer wall grows filters.

**RLS cost:** own-row predicates are indexed equality (`user_id = auth.uid()`
against PK/FK btrees). Permission predicates use the baseline's STABLE
security-definer helpers — cached per statement, tiny role tables. The
announcements select adds `publish_at <= now()`, served by
idx_announcements_org_publish.

**Triggers:** `fn_notifications_touch` fires only on UPDATE of announcements /
app_settings — cold admin paths. Notifications themselves have no trigger:
insert volume is the schema's highest and needs zero write amplification.
