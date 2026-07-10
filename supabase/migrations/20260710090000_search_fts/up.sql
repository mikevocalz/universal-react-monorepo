-- 20260710090000_search_fts / up.sql — additive, idempotent.

alter table songs add column if not exists fts tsvector
  generated always as (to_tsvector('english',
    coalesce(title,'') || ' ' || coalesce(composer,'') || ' ' || coalesce(arranger,''))) stored;
create index if not exists idx_songs_fts on songs using gin (fts);

alter table events add column if not exists fts tsvector
  generated always as (to_tsvector('english',
    coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || coalesce(venue,''))) stored;
create index if not exists idx_events_fts on events using gin (fts);

alter table posts add column if not exists fts tsvector
  generated always as (to_tsvector('english', coalesce(body,''))) stored;
create index if not exists idx_posts_fts on posts using gin (fts);

alter table documents add column if not exists fts tsvector
  generated always as (to_tsvector('english', coalesce(title,''))) stored;
create index if not exists idx_documents_fts on documents using gin (fts);

alter table media_items add column if not exists fts tsvector
  generated always as (to_tsvector('english',
    coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || coalesce(collection,''))) stored;
create index if not exists idx_media_fts on media_items using gin (fts);

alter table announcements add column if not exists fts tsvector
  generated always as (to_tsvector('english',
    coalesce(title,'') || ' ' || coalesce(body,''))) stored;
create index if not exists idx_announcements_fts on announcements using gin (fts);

-- INVOKER security: every branch runs under the caller's RLS. This is the
-- §14 guarantee — permissions applied IN the query, never post-filtered.
create or replace function fn_global_search(q text, max_results int default 30)
returns table (entity_type text, entity_id uuid, title text, snippet text, rank real)
language sql stable security invoker set search_path = public as $$
  with query as (select websearch_to_tsquery('english', q) as tsq)
  (select 'song' as entity_type, s.id as entity_id, s.title as title,
          coalesce(s.composer,'') as snippet, ts_rank(s.fts, query.tsq) as rank
     from songs s, query where s.fts @@ query.tsq)
  union all
  (select 'event', e.id, e.title, coalesce(e.venue,''), ts_rank(e.fts, query.tsq)
     from events e, query where e.fts @@ query.tsq)
  union all
  (select 'post', p.id, left(p.body, 80), '', ts_rank(p.fts, query.tsq)
     from posts p, query where p.fts @@ query.tsq and p.moderation_status = 'visible')
  union all
  (select 'document', d.id, d.title, d.category, ts_rank(d.fts, query.tsq)
     from documents d, query where d.fts @@ query.tsq)
  union all
  (select 'media_item', m.id, m.title, coalesce(m.collection,''), ts_rank(m.fts, query.tsq)
     from media_items m, query where m.fts @@ query.tsq)
  union all
  (select 'announcement', a.id, a.title, left(coalesce(a.body,''),80), ts_rank(a.fts, query.tsq)
     from announcements a, query where a.fts @@ query.tsq)
  union all
  (select 'member', pr.user_id, pr.display_name,
          coalesce(pr.voice_part::text,''), 0.5
     from profiles pr, query
     where pr.display_name ilike '%' || q || '%')
  order by rank desc
  limit max_results
$$;
