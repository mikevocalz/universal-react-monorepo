# Deep-link matrix (§1.1 / §13.2)

Universal/App Links target **app.sosinspires.org**; the native scheme is
`sosinspires://`. The web path in `packages/navigation/route-metadata` is the
single source of truth — native targets derive from it.

| Surface | Web (app.sosinspires.org) | Native route | Split (§9.1, flag on, regular width) |
|---|---|---|---|
| Home | `/home` | `/(drawer)/(tabs)/(home)` | full-width |
| Events | `/events` | `/(drawer)/(tabs)/events` | list ▸ detail |
| Community | `/community` | `/(drawer)/(tabs)/community` | full-width |
| Profile | `/profile` | `/(drawer)/(tabs)/profile` | full-width |
| Media | `/media` | coming-soon (PROMPT-11) | list ▸ detail |
| Resources | `/resources` | coming-soon (PROMPT-12) | list ▸ detail + inspector |
| Songs | `/songs` | coming-soon (PROMPT-12) | list ▸ detail |
| Rehearsals | `/rehearsals` | coming-soon (PROMPT-13) | list ▸ detail |
| Documents | `/documents` | coming-soon (PROMPT-12) | list ▸ detail |
| Directory | `/directory` | coming-soon (PROMPT-14) | list ▸ detail |
| Director tools | `/director/*` | coming-soon (PROMPT-15) | per-surface |

Rules:
- iOS `associatedDomains: applinks:app.sosinspires.org`; Android `intentFilters`
  with `autoVerify` (AASA + assetlinks.json served from apps/web — PROMPT-17).
- When AdaptiveSplit is active, a deep link into a `detail` surface resolves
  into the secondary column, never a full-screen push (§9.1 acceptance —
  verified when the first list▸detail surface ships in PROMPT-12).
- Auth-gated links bounce through login and resume to the original target
  (PROMPT-6).
