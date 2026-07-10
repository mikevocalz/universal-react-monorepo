-- rollback.sql — identical to down.sql for this greenfield package;
-- later packages differ (phased/partial rollbacks).
-- Note: identity-baseline tables and helper fns are untouched.
\i down.sql
