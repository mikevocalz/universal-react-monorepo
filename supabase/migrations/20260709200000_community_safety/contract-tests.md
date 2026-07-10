# Contract tests — community safety (run at provisioning)
1. Member reports a post → row visible to reporter + moderator; second report
   of same entity by same member → unique violation.
2. Non-moderator selects another member's report → 0 rows.
3. Moderator updates status to 'actioned' → accepted; member attempt → rejected.
4. Block: A blocks B → A sees row; B sees nothing; B cannot delete it.
