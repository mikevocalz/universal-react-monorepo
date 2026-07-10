# RLS review — search FTS
`fn_global_search` is SECURITY INVOKER: each UNION branch executes under the
caller's own RLS policies, so anon sees nothing, a member sees member-visible
rows, a minor-hidden profile never surfaces. No new policies; no posture
change. Member branch honors the directory policy (private rows filtered by
profiles RLS before ilike ever runs).
