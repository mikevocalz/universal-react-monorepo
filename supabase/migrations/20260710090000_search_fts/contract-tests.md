# Contract tests — search (run at provisioning)
1. Anon calls fn_global_search('praise') → 0 rows (every branch RLS-empty).
2. Member search returns visible posts only; a 'pending' minor post never
   surfaces even on exact match.
3. Directory-private profile absent from member-branch results; the member
   themself DOES find their own profile.
4. Unassigned score content never appears (scores are not in the FTS union —
   deliberate: §11.1 licensing).
5. websearch syntax ("total praise" -alto) parses without error.
