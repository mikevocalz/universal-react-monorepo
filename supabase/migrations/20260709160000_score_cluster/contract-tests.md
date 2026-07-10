# Contract tests — score cluster (run at provisioning)

1. Anon selects score_files → permission denied / 0 rows. **The critical one.**
2. Authenticated member (no assignment) selects score_versions → 0 rows.
3. Member assigned DIRECTLY to version V (published) → sees V, its parts,
   director notes; sibling unpublished version invisible.
4. Member whose SECTION is assigned → same as #3 via section path.
5. Assignment revoked → V disappears; member's existing annotations no longer
   readable by them (fn gate) — assert both.
6. Member writes annotation on unassigned version → rejected (with check).
7. Member inserts access_log with own user_id → accepted; with another user_id
   → rejected; update/delete of any access_log row → rejected.
8. practice_sessions: member reads only own; director (analytics.view) reads all.
9. tempo_percent 49 or 121 → check violation.
10. Director (resources.upload) full CRUD on versions/parts/mappings/licenses;
    member denied on each write.
11. verify.sql returns all-true (esp. #2 raw_scores_locked).
