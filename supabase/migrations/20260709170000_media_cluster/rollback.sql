-- rollback.sql — identical to down.sql for this greenfield package;
-- later packages differ (phased/partial rollbacks).
-- Note: identity-baseline tables and helper fns are untouched; Bunny CDN
-- assets are external and are NOT deleted by a DB rollback (orphaned Bunny
-- objects must be reaped by the media publish workflow's cleanup job).
\i down.sql
