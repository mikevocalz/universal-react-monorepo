# Community safety — plan

**Scope:** reports (polymorphic on entity_type/entity_id), user_blocks.
Closes the PROMPT-10 report/block gap in the community cluster.

**Stop-the-line checklist:**
- [x] No data dropped (greenfield)
- [x] No existing clients
- [x] RLS on both tables (verify.sql asserts)
- [x] verify.sql + rollback.sql included
- [x] Reviews included
