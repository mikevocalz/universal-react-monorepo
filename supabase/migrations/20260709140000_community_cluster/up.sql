-- 20260709140000_community_cluster / up.sql
-- Community domain: posts + polymorphic comments/reactions/bookmarks (§3.1),
-- mentions, hashtags, polls. §6 minor moderation gate. Idempotent.
-- Depends on: 20260709120000_identity_baseline (organizations, profiles,
-- choir_sections, fn_is_member, fn_has_permission).

-- ---------- posts ----------
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  author_id uuid not null references profiles(user_id) on delete cascade,
  body text not null,
  image_paths text[] not null default '{}',
  post_type text not null default 'post'
    check (post_type in ('post','celebration','prayer_request')),
  section_id uuid references choir_sections(id), -- null = org-wide feed
  pinned boolean not null default false,
  moderation_status text not null default 'visible'
    check (moderation_status in ('visible','pending','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- comments (§3.1 polymorphic: same table for every entity) ----------
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null
    check (entity_type in ('post','event','song','rehearsal','media_item','announcement','document')),
  entity_id uuid not null,
  author_id uuid not null references profiles(user_id) on delete cascade,
  body text not null,
  parent_comment_id uuid references comments(id) on delete cascade,
  moderation_status text not null default 'visible'
    check (moderation_status in ('visible','pending','removed')),
  created_at timestamptz not null default now()
);

-- ---------- reactions (§3.1 polymorphic) ----------
create table if not exists reactions (
  entity_type text not null
    check (entity_type in ('post','event','song','rehearsal','media_item','announcement','document')),
  entity_id uuid not null,
  user_id uuid not null references profiles(user_id) on delete cascade,
  reaction_key text not null,
  created_at timestamptz not null default now(),
  primary key (entity_type, entity_id, user_id, reaction_key)
);

-- ---------- bookmarks (§3.1 polymorphic) ----------
create table if not exists bookmarks (
  entity_type text not null
    check (entity_type in ('post','event','song','rehearsal','media_item','announcement','document')),
  entity_id uuid not null,
  user_id uuid not null references profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (entity_type, entity_id, user_id)
);

-- ---------- mentions ----------
create table if not exists mentions (
  id uuid primary key default gen_random_uuid(),
  comment_id uuid references comments(id) on delete cascade,
  post_id uuid references posts(id) on delete cascade,
  mentioned_user_id uuid not null references profiles(user_id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(comment_id, post_id) = 1)
);

-- ---------- hashtags ----------
create table if not exists hashtags (
  tag text primary key
);

create table if not exists post_hashtags (
  post_id uuid not null references posts(id) on delete cascade,
  tag text not null references hashtags(tag) on delete cascade,
  primary key (post_id, tag)
);

-- ---------- polls ----------
create table if not exists polls (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null unique references posts(id) on delete cascade,
  question text not null,
  closes_at timestamptz
);

create table if not exists poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references polls(id) on delete cascade,
  label text not null,
  sort int not null default 0
);

create table if not exists poll_votes (
  poll_id uuid not null references polls(id) on delete cascade,
  option_id uuid not null references poll_options(id) on delete cascade,
  user_id uuid not null references profiles(user_id) on delete cascade,
  primary key (poll_id, user_id) -- one vote per user per poll
);

-- ---------- triggers (§6 minor gate + moderation-field guard) ----------

-- §6: content authored by a minor lands as 'pending' regardless of what the
-- client sends. security definer so the profiles read bypasses directory RLS.
create or replace function fn_minor_moderation_gate() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from profiles p
    where p.user_id = new.author_id and p.is_minor
  ) then
    new.moderation_status := 'pending';
  end if;
  return new;
end $$;

drop trigger if exists trg_posts_minor_gate on posts;
create trigger trg_posts_minor_gate
  before insert on posts
  for each row execute function fn_minor_moderation_gate();

drop trigger if exists trg_comments_minor_gate on comments;
create trigger trg_comments_minor_gate
  before insert on comments
  for each row execute function fn_minor_moderation_gate();

-- Authors may edit their own body/images, but only feed.moderate may change
-- moderation_status or pinned (RLS is row-level; this guards the columns).
create or replace function fn_posts_guard_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is null for service_role / postgres sessions (they bypass RLS;
  -- the guard is for end-user JWT sessions only).
  if (new.moderation_status is distinct from old.moderation_status
      or new.pinned is distinct from old.pinned)
     and auth.uid() is not null
     and not fn_has_permission(auth.uid(), 'feed.moderate') then
    raise exception 'only feed.moderate may change moderation_status or pinned';
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_posts_guard_update on posts;
create trigger trg_posts_guard_update
  before update on posts
  for each row execute function fn_posts_guard_update();

-- ---------- indexes ----------
create index if not exists idx_posts_org_created on posts (organization_id, created_at desc);
create index if not exists idx_posts_section_created on posts (section_id, created_at desc);
create index if not exists idx_comments_entity on comments (entity_type, entity_id, created_at);
create index if not exists idx_reactions_entity on reactions (entity_type, entity_id);
create index if not exists idx_bookmarks_user on bookmarks (user_id, created_at desc);
create index if not exists idx_mentions_user on mentions (mentioned_user_id, created_at desc);
create index if not exists idx_post_hashtags_tag on post_hashtags (tag);
create index if not exists idx_poll_options_poll on poll_options (poll_id, sort);

-- ---------- RLS: deny-by-default on ALL tables ----------
alter table posts         enable row level security;
alter table comments      enable row level security;
alter table reactions     enable row level security;
alter table bookmarks     enable row level security;
alter table mentions      enable row level security;
alter table hashtags      enable row level security;
alter table post_hashtags enable row level security;
alter table polls         enable row level security;
alter table poll_options  enable row level security;
alter table poll_votes    enable row level security;

-- posts: feed.view sees visible rows; authors always see own (incl. pending /
-- removed); feed.moderate sees + manages everything.
drop policy if exists posts_select_visible on posts;
create policy posts_select_visible on posts for select
  to authenticated using (
    fn_has_permission(auth.uid(), 'feed.view') and moderation_status = 'visible'
  );

drop policy if exists posts_select_own on posts;
create policy posts_select_own on posts for select
  to authenticated using (author_id = auth.uid());

drop policy if exists posts_insert_own on posts;
create policy posts_insert_own on posts for insert
  to authenticated with check (
    author_id = auth.uid() and fn_has_permission(auth.uid(), 'feed.post')
  );

drop policy if exists posts_update_own on posts;
create policy posts_update_own on posts for update
  to authenticated
  using (author_id = auth.uid() and moderation_status <> 'removed')
  with check (author_id = auth.uid());
  -- moderation_status/pinned changes blocked by trg_posts_guard_update

drop policy if exists posts_delete_own on posts;
create policy posts_delete_own on posts for delete
  to authenticated using (author_id = auth.uid());

drop policy if exists posts_moderate_all on posts;
create policy posts_moderate_all on posts for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- comments: same shape as posts (visible via feed.view; own always; own-row
-- insert/delete gated on feed.post; moderate override).
drop policy if exists comments_select_visible on comments;
create policy comments_select_visible on comments for select
  to authenticated using (
    fn_has_permission(auth.uid(), 'feed.view') and moderation_status = 'visible'
  );

drop policy if exists comments_select_own on comments;
create policy comments_select_own on comments for select
  to authenticated using (author_id = auth.uid());

drop policy if exists comments_insert_own on comments;
create policy comments_insert_own on comments for insert
  to authenticated with check (
    author_id = auth.uid() and fn_has_permission(auth.uid(), 'feed.post')
  );

drop policy if exists comments_delete_own on comments;
create policy comments_delete_own on comments for delete
  to authenticated using (
    author_id = auth.uid() and fn_has_permission(auth.uid(), 'feed.post')
  );

drop policy if exists comments_moderate_all on comments;
create policy comments_moderate_all on comments for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- reactions: feed.view reads; own-row insert/delete with feed.post; moderate override.
drop policy if exists reactions_select_view on reactions;
create policy reactions_select_view on reactions for select
  to authenticated using (fn_has_permission(auth.uid(), 'feed.view'));

drop policy if exists reactions_insert_own on reactions;
create policy reactions_insert_own on reactions for insert
  to authenticated with check (
    user_id = auth.uid() and fn_has_permission(auth.uid(), 'feed.post')
  );

drop policy if exists reactions_delete_own on reactions;
create policy reactions_delete_own on reactions for delete
  to authenticated using (
    user_id = auth.uid() and fn_has_permission(auth.uid(), 'feed.post')
  );

drop policy if exists reactions_moderate_all on reactions;
create policy reactions_moderate_all on reactions for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- bookmarks: PRIVATE — own-row select/insert/delete only (tighter than the
-- other polymorphic tables; nobody needs another member's reading list).
drop policy if exists bookmarks_select_own on bookmarks;
create policy bookmarks_select_own on bookmarks for select
  to authenticated using (user_id = auth.uid());

drop policy if exists bookmarks_insert_own on bookmarks;
create policy bookmarks_insert_own on bookmarks for insert
  to authenticated with check (
    user_id = auth.uid() and fn_has_permission(auth.uid(), 'feed.post')
  );

drop policy if exists bookmarks_delete_own on bookmarks;
create policy bookmarks_delete_own on bookmarks for delete
  to authenticated using (user_id = auth.uid());

-- mentions: mentioned user + feed.view read; author of the carrying
-- post/comment writes (feed.post); moderate override.
drop policy if exists mentions_select_scoped on mentions;
create policy mentions_select_scoped on mentions for select
  to authenticated using (
    mentioned_user_id = auth.uid() or fn_has_permission(auth.uid(), 'feed.view')
  );

drop policy if exists mentions_insert_own_content on mentions;
create policy mentions_insert_own_content on mentions for insert
  to authenticated with check (
    fn_has_permission(auth.uid(), 'feed.post')
    and (
      (post_id is not null and exists (
        select 1 from posts p where p.id = post_id and p.author_id = auth.uid()))
      or
      (comment_id is not null and exists (
        select 1 from comments c where c.id = comment_id and c.author_id = auth.uid()))
    )
  );

drop policy if exists mentions_moderate_all on mentions;
create policy mentions_moderate_all on mentions for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- hashtags: shared dictionary — members read, feed.post inserts, moderate prunes.
drop policy if exists hashtags_select_members on hashtags;
create policy hashtags_select_members on hashtags for select
  to authenticated using (fn_is_member(auth.uid()));

drop policy if exists hashtags_insert_posters on hashtags;
create policy hashtags_insert_posters on hashtags for insert
  to authenticated with check (fn_has_permission(auth.uid(), 'feed.post'));

drop policy if exists hashtags_moderate_all on hashtags;
create policy hashtags_moderate_all on hashtags for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- post_hashtags: members read; author tags/untags own post; moderate override.
drop policy if exists post_hashtags_select_members on post_hashtags;
create policy post_hashtags_select_members on post_hashtags for select
  to authenticated using (fn_is_member(auth.uid()));

drop policy if exists post_hashtags_write_own_post on post_hashtags;
create policy post_hashtags_write_own_post on post_hashtags for all
  to authenticated
  using (exists (
    select 1 from posts p where p.id = post_id and p.author_id = auth.uid()))
  with check (
    fn_has_permission(auth.uid(), 'feed.post')
    and exists (
      select 1 from posts p where p.id = post_id and p.author_id = auth.uid())
  );

drop policy if exists post_hashtags_moderate_all on post_hashtags;
create policy post_hashtags_moderate_all on post_hashtags for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- polls: members read; owner of the carrying post creates/manages (feed.post);
-- moderate override. PK on poll_votes enforces one vote per user.
drop policy if exists polls_select_members on polls;
create policy polls_select_members on polls for select
  to authenticated using (fn_is_member(auth.uid()));

drop policy if exists polls_write_own_post on polls;
create policy polls_write_own_post on polls for all
  to authenticated
  using (exists (
    select 1 from posts p where p.id = post_id and p.author_id = auth.uid()))
  with check (
    fn_has_permission(auth.uid(), 'feed.post')
    and exists (
      select 1 from posts p where p.id = post_id and p.author_id = auth.uid())
  );

drop policy if exists polls_moderate_all on polls;
create policy polls_moderate_all on polls for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

drop policy if exists poll_options_select_members on poll_options;
create policy poll_options_select_members on poll_options for select
  to authenticated using (fn_is_member(auth.uid()));

drop policy if exists poll_options_write_own_post on poll_options;
create policy poll_options_write_own_post on poll_options for all
  to authenticated
  using (exists (
    select 1 from polls pl join posts p on p.id = pl.post_id
    where pl.id = poll_id and p.author_id = auth.uid()))
  with check (
    fn_has_permission(auth.uid(), 'feed.post')
    and exists (
      select 1 from polls pl join posts p on p.id = pl.post_id
      where pl.id = poll_id and p.author_id = auth.uid())
  );

drop policy if exists poll_options_moderate_all on poll_options;
create policy poll_options_moderate_all on poll_options for all
  to authenticated using (fn_has_permission(auth.uid(), 'feed.moderate'))
  with check (fn_has_permission(auth.uid(), 'feed.moderate'));

-- poll_votes: members read (results); vote own row while the poll is open;
-- change own vote while open; PK enforces vote-once.
drop policy if exists poll_votes_select_members on poll_votes;
create policy poll_votes_select_members on poll_votes for select
  to authenticated using (fn_is_member(auth.uid()));

drop policy if exists poll_votes_insert_own on poll_votes;
create policy poll_votes_insert_own on poll_votes for insert
  to authenticated with check (
    user_id = auth.uid() and fn_is_member(auth.uid())
    and exists (
      select 1 from polls pl
      where pl.id = poll_id and (pl.closes_at is null or pl.closes_at > now()))
  );

drop policy if exists poll_votes_update_own on poll_votes;
create policy poll_votes_update_own on poll_votes for update
  to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from polls pl
      where pl.id = poll_id and (pl.closes_at is null or pl.closes_at > now()))
  );
