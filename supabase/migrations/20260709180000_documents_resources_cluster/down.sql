-- down.sql — full teardown of the documents & resources cluster (greenfield-safe).
-- Reverse of up.sql creation order; identity baseline is untouched.
drop table if exists favorites;
drop table if exists downloads;
drop trigger if exists trg_documents_touch on documents;
drop table if exists documents;
drop trigger if exists trg_resource_items_touch on resource_items;
drop table if exists resource_items;
drop function if exists fn_resources_touch();
drop table if exists resource_folders;
