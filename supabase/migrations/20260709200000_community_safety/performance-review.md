# Performance review — community safety
- idx_reports_status (status, created_at desc): the moderation queue reads
  open-first, newest-first; matches exactly.
- user_blocks PK serves the feed's "exclude blocked authors" lookup per user.
