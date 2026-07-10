drop function if exists fn_global_search(text, int);
alter table songs drop column if exists fts;
alter table events drop column if exists fts;
alter table posts drop column if exists fts;
alter table documents drop column if exists fts;
alter table media_items drop column if exists fts;
alter table announcements drop column if exists fts;
