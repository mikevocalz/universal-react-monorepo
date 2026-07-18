/**
 * §3.3 dependency-direction rules, enforced as CI-failing lint.
 * Compose into a flat config: `boundaries()` for the workspace-wide baseline,
 * or `boundaries(FORBID_DOMAIN_FROM_UI)` etc. for stricter packages.
 */

// GSAP is landing-page-only (§8.1) — never in packages/* or member surfaces.
export const FORBID_GSAP = [
  {
    group: ['gsap', 'gsap/*'],
    message: 'GSAP is scoped to the (site) landing only (§8.1).',
  },
];

// Browser motion/rendering systems must not enter the native app or shared
// package code that Metro can resolve.
export const FORBID_WEB_RENDERING_FROM_NATIVE = [
  ...FORBID_GSAP,
  {
    group: [
      'framer-motion',
      'framer-motion/*',
      'lenis',
      'lenis/*',
      '@studio-freight/lenis',
      '@studio-freight/lenis/*',
      '@react-three/fiber',
      '@react-three/fiber/*',
      '@react-three/drei',
      '@react-three/drei/*',
    ],
    message:
      'Browser-only animation/rendering libraries stay in apps/web or *.web files; native uses Reanimated, Gesture Handler, Legend Motion, and Skia.',
  },
];

// Backend SDKs are only touched through @sos/supabase / @sos/payload,
// and only from repositories inside packages/app/<domain>.
export const FORBID_BACKEND_DIRECT = [
  {
    group: ['@supabase/*'],
    message:
      'Supabase is imported only inside packages/supabase; app code goes through a domain repository (packages/app/<domain>/repository).',
  },
  {
    group: ['payload', '@payloadcms/*'],
    message:
      'Payload is accessed via @sos/payload (client) or apps/admin/src (server) only.',
  },
];

// Package boundaries: consume the index, never internals.
export const FORBID_DEEP_IMPORTS = [
  {
    group: ['@sos/*/src/*'],
    message: 'Deep imports bypass the package public API — import from the package index.',
  },
];

// packages/ui is pure presentation: no domains, no backends, no navigation.
export const FORBID_DOMAIN_FROM_UI = [
  {
    group: ['@sos/app', '@sos/app/*', '@sos/supabase*', '@sos/payload*', '@sos/navigation*'],
    message: 'packages/ui depends only on @sos/theme and @sos/shared (§3.3).',
  },
];

// apps/site is public marketing: no member data, no Supabase.
export const FORBID_MEMBER_DATA_FROM_SITE = [
  {
    group: ['@sos/supabase*', '@sos/app', '@sos/app/*', '@sos/navigation*'],
    message: 'apps/site consumes only @sos/ui, @sos/theme, @sos/payload, @sos/shared (§3.3).',
  },
];

// score-engine is a leaf: shared utilities only.
export const FORBID_NONLEAF_FROM_SCORE_ENGINE = [
  {
    group: ['@sos/app', '@sos/app/*', '@sos/supabase*', '@sos/payload*', '@sos/ui*', '@sos/navigation*'],
    message: 'packages/score-engine depends only on @sos/shared (§3.3 leaf).',
  },
];

export function boundaries(extraPatterns = []) {
  return {
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...FORBID_BACKEND_DIRECT, ...FORBID_DEEP_IMPORTS, ...extraPatterns] },
      ],
    },
  };
}
