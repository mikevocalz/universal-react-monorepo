# Documentation registry (§2.1)

**Rule: no API without a doc citation.** Navigate to the installed version's docs from these entry points; read the changelog on every version bump. A dead link here is a bug — fix it in the same PR.

| Area | Docs |
|---|---|
| Expo SDK / packages (image, audio, video, notifications, filesystem…) | https://docs.expo.dev · per-package: https://docs.expo.dev/versions/latest/ |
| Expo Router (incl. SplitView) | https://docs.expo.dev/router/introduction/ · https://docs.expo.dev/versions/latest/sdk/router/split-view/ |
| Expo React Server Components | https://docs.expo.dev/guides/server-components/ · https://docs.expo.dev/guides/testing-rsc/ · https://expo.dev/blog/universal-react-server-components-developer-preview · https://github.com/EvanBacon/expo-router-google-home · https://github.com/EvanBacon/expo-rsc-movies |
| EAS Hosting (server functions deploy) | https://docs.expo.dev/eas/hosting/introduction/ |
| EAS (build/submit/update/env) | https://docs.expo.dev/eas/ |
| Expo HTML Elements | https://github.com/expo/html-elements |
| React Native | https://reactnative.dev/docs/getting-started |
| Solito | https://solito.dev |
| Next.js | https://nextjs.org/docs |
| NativeWind | https://www.nativewind.dev |
| Tailwind CSS v4 | https://tailwindcss.com/docs |
| Reanimated (incl. CSS animations/transitions) | https://docs.swmansion.com/react-native-reanimated/ |
| react-native-worklets | https://docs.swmansion.com/react-native-worklets/ |
| Gesture Handler | https://docs.swmansion.com/react-native-gesture-handler/ |
| react-native-audio-api | https://docs.swmansion.com/react-native-audio-api/ |
| React Native Skia (incl. web/CanvasKit) | https://shopify.github.io/react-native-skia/ |
| Legend List / Legend Motion | https://legendapp.com/open-source/list/ · https://legendapp.com/open-source/motion/ |
| react-native-ease | https://www.npmjs.com/package/react-native-ease (README is canonical) |
| TanStack Query / Form / Table / Virtual / Pacer | https://tanstack.com/query/latest · /form/latest · /table/latest · /virtual/latest · /pacer/latest |
| Zustand | https://zustand.docs.pmnd.rs |
| react-native-mmkv | https://github.com/mrousavy/react-native-mmkv |
| Zod | https://zod.dev |
| Supabase (DB, Auth, RLS, Storage, Realtime, Functions) | https://supabase.com/docs · RLS: https://supabase.com/docs/guides/database/postgres/row-level-security |
| Payload CMS | https://payloadcms.com/docs |
| Verovio | https://book.verovio.org · https://www.verovio.org |
| Tone.js | https://tonejs.github.io |
| Audiveris (OMR) | https://audiveris.github.io/audiveris/ |
| MusicXML 4.0 spec | https://www.w3.org/2021/06/musicxml40/ |
| GSAP / ScrollTrigger (apps/site only) | https://gsap.com/docs/v3/ · https://gsap.com/docs/v3/Plugins/ScrollTrigger/ |
| Lenis | https://github.com/darkroomengineering/lenis |
| Storybook | https://storybook.js.org/docs |
| pnpm workspaces / catalogs | https://pnpm.io/workspaces · https://pnpm.io/catalogs |
| Turborepo | https://turborepo.com/docs |

## Version deviations from PROMPT-0 §2 (resolved 2026-07-09)

| PROMPT-0 says | Reality | Decision |
|---|---|---|
| Skia from `@next` dist-tag | `@next` (2.6.3-next.2) is *behind* stable 2.6.9; stable is the New-Arch line now | Pin stable 2.6.9 |
| Payload CMS v4 | v4 is canary-only; latest stable 3.85.2 | Pin 3.85.2, upgrade when v4 stabilizes |
| Storybook 9 | Latest is 10.4.6 | Use 10 |
| NativeWind v5 | v5 is `5.0.0-preview.4` (preview dist-tag) | Scaffold stays NW4/TW3; NW5-preview + TW4 migration is the PROMPT-2 theme pass |
| Latest stable TypeScript | TS 7.0.2 is latest; Expo SDK 57 pins ~6.0.3 | Follow Expo: ~6.0.3 workspace-wide |
