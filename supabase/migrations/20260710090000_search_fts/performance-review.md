# Performance review — search FTS
Generated STORED tsvector columns + GIN indexes per entity: query cost is
index scans + a 7-way union limited to 30. Profile branch uses ilike on
display_name (small table, choir scale); promote to trigram index if the
directory outgrows ~5k rows.
