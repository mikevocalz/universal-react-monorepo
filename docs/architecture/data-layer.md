# Data layer conventions (§4 / §4.1)

## Reads — single ownership, no double-fetching
A given read is owned by exactly ONE mechanism:
- **Server-composed surfaces** (read-heavy, personalized rails): route/screen →
  Server Function (`packages/app/<domain>/server/`) → repository. Native:
  streamed via `<ServerIsland>`; web: Next server components calling the same
  repositories.
- **Interactive client state** (pagination, optimistic flows): TanStack Query.
Never both on one screen.

## TanStack Query
- One `QueryClient` per app via `AppQueryProvider` (`packages/app/providers`).
  Defaults: staleTime 60s, gc 30m, retry 2, no refetch-on-focus; mutations
  never retry.
- Keys come ONLY from `<domain>/queries/<domain>.keys.ts` factories — inline
  `queryKey: [...]` literals fail lint (rule in @sos/config eslint base).
- Mutation template: `packages/app/events/mutations/rsvp-event.mutation.ts` —
  typed input, explicit `can()` permission check, optimistic update, rollback
  in `onError`, invalidate in `onSettled`. Copy that shape.

## Zustand
- Store-per-concern, living in its owning domain
  (`packages/app/settings/store/preferences.store.ts` is the example).
- NEVER server state — anything fetchable belongs in Query. Review-blocker.
- Persistence only via `createPersistedStore` (MMKV native / localStorage web).

## RSC rail (§4.1 — binding)
- `experiments.reactServerFunctions: true` on mobile; **`reactServerComponentRoutes`
  stays OFF** (no navigator support, no EAS Update for server trees).
- Server Functions live in `packages/app/<domain>/server/`, marked `'use server'`,
  and stream PROPS into `'use client'` leaves — client modules cross the
  boundary **by reference, never by execution** (html-elements etc. cannot be
  imported into server modules; our jest-expo RSC harness enforces this).
- Every RSC surface is flag-gated (`EXPO_PUBLIC_SERVER_FUNCTIONS=1`) with an
  identical client-rendered fallback (`<ServerIsland serverFn clientFallback>`)
  because server content is not OTA-updatable.
- Post-mutation: invalidate Query caches AND call `useServerRefresh()`
  (expo `router.reload()` / next `router.refresh()`).
- **Deploy topology:** Expo Server Functions bundle via Expo CLI → EAS Hosting,
  versioned per build profile. Next apps' RSC runs on Vercel. Never serve Expo
  RSC payloads from the Vercel projects. Repositories are runtime-agnostic —
  server callers inject `createTokenServerClient(sessionToken)` / the Next
  cookie client from `packages/supabase`; identical Zod env schema validated in
  both dashboards.
- Boundary assertions: `server-only` in `@sos/score-engine/derive` and domain
  `server/` modules as they grow; RSC render tests per platform via the shared
  preset `@sos/testing/jest-rsc-preset.js` (`__rsc_tests__/` dirs).
