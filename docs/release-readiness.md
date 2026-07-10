# Release readiness — PROMPT-18 status

## Automated & green in CI
- 20 contract tests (permissions matrix, comments/favorites polymorphism,
  signed-URL TTLs, audio-focus arbiter, media consent, WCAG contrast audit
  both themes — caught + fixed the light-mode focus token)
- 21 score-engine tests (5 canonical fixtures × widths, isolation pitch
  correctness, anti-drift ≤ 1 frame @60% over 5 min, scheduler behavior)
- RSC render suites per platform (ui primitives, app server functions)
- 10 migration packages proven in PGlite: up → verify → down → re-up
- Turbo pipeline: typecheck, lint (boundary + inline-key + GSAP-scope rules),
  build (web static/PPR, storybook), tests; expo-doctor 20/20; no service-role
  material in client bundles (CI grep); no committed .env

## Perf posture
- Virtualized: feed (Legend List / TanStack Virtual, 1k-item story). Plain maps
  on events/resources/directory are deliberate at choir scale (≲500 rows) —
  promote if row counts grow.
- Off critical path: GSAP (effect-loaded), CanvasKit (P2), landing static-first.
- Native bundle 8.1MB hbc — track against 10MB budget.

## Waivers — need device / provisioned backend (§18 acceptance)
| Item | Blocked on |
|---|---|
| Physical iPhone/Android/tablet RC walkthrough | devices |
| VoiceOver/TalkBack scripted flows; large-text sweep | devices |
| Background audio + interruption behavior | devices |
| Airplane-mode offline practice + session sync | devices |
| Notification deep-link matrix cold/warm/background | devices + push |
| Lighthouse ≥90/≥95 + tri-browser glass | browser lab |
| DB-side RLS/search/license contract matrices | Supabase project |
| eas production dry run + store assets | EAS account decision |
| Payload mount + admin portal (PROMPT-15) | Supabase project |
