/**
 * @sos/theme — the single token source (PROMPT-2).
 * Brand: burgundy, black, pumpkin orange. Warm dark mode + elegant light mode.
 *
 * `build-css.mjs` emits theme.css (Tailwind v4 `@theme` variables consumed by
 * NativeWind v5 on native and Tailwind on web). TS consumers (Skia, charts,
 * programmatic color math) import these exports directly.
 * No hex values exist outside this file.
 */

// ---- primitive palettes -----------------------------------------------------

export const palette = {
  // deep burgundy — the brand field
  burgundy: {
    50: '#FBF3F4',
    100: '#F5E2E5',
    200: '#EAC2C8',
    300: '#D9959F',
    400: '#C05E6D',
    500: '#A03648',
    600: '#822736',
    700: '#5C1A24',
    800: '#451219',
    900: '#2A0E14',
    950: '#1A070B',
  },
  // pumpkin orange — the accent moment
  ember: {
    50: '#FEF5EC',
    100: '#FDE8D2',
    200: '#FACDA0',
    300: '#F5B173',
    400: '#EF9440',
    500: '#E8761E',
    600: '#CB5F12',
    700: '#A84B0E',
    800: '#7C370B',
    900: '#572507',
    950: '#331503',
  },
  // warm near-black neutrals + cream
  ink: {
    50: '#F8F6F4',
    100: '#F1EDE9',
    200: '#E2DBD4',
    300: '#C9BFB6',
    400: '#A5988D',
    500: '#83766B',
    600: '#62564D',
    700: '#463C35',
    800: '#2C2622',
    900: '#1A1512',
    950: '#100C0A',
  },
  white: '#FFFFFF',
} as const;

// ---- semantic colors (light / dark) ----------------------------------------
// Emitted as `light-dark(...)` so system-following is zero-code on every platform.

export const semantic = {
  surface: { light: palette.ink[50], dark: palette.ink[950] },
  'surface-raised': { light: palette.white, dark: palette.ink[900] },
  'surface-sunken': { light: palette.ink[100], dark: palette.burgundy[950] },
  text: { light: palette.ink[950], dark: palette.ink[50] },
  'text-muted': { light: palette.ink[600], dark: palette.ink[400] },
  'text-inverse': { light: palette.ink[50], dark: palette.ink[950] },
  primary: { light: palette.burgundy[700], dark: palette.burgundy[500] },
  'primary-pressed': { light: palette.burgundy[800], dark: palette.burgundy[600] },
  'on-primary': { light: palette.ink[50], dark: palette.ink[50] },
  accent: { light: palette.ember[500], dark: palette.ember[400] },
  'accent-pressed': { light: palette.ember[600], dark: palette.ember[500] },
  'on-accent': { light: palette.ink[950], dark: palette.ink[950] },
  border: { light: palette.ink[200], dark: palette.ink[800] },
  'border-strong': { light: palette.ink[300], dark: palette.ink[700] },
  focus: { light: palette.ember[700], dark: palette.ember[400] }, // ember-500 fails 3:1 on light surface (contrast audit)
  danger: { light: '#B3261E', dark: '#F2B8B5' },
  'on-danger': { light: palette.white, dark: '#601410' },
} as const;

// ---- typography -------------------------------------------------------------

export const fontFamilies = {
  // Fraunces: display serif (concert-program moments). Inter: workhorse sans.
  display: "'Fraunces', ui-serif, Georgia, serif",
  sans: "'Inter', system-ui, -apple-system, sans-serif",
} as const;

/** Display scale for hero/masthead moments; body text uses the Tailwind defaults. */
export const typeScale = {
  'display-2xl': { size: '4.5rem', lineHeight: '1.05', tracking: '-0.02em' },
  'display-xl': { size: '3.75rem', lineHeight: '1.05', tracking: '-0.02em' },
  'display-lg': { size: '3rem', lineHeight: '1.1', tracking: '-0.01em' },
  'display-md': { size: '2.25rem', lineHeight: '1.15', tracking: '-0.01em' },
  'display-sm': { size: '1.875rem', lineHeight: '1.2', tracking: '0' },
} as const;

// ---- layout -----------------------------------------------------------------

/** §8.2 content-width scale — width scales by adding columns, not stretching. */
export const contentWidths = {
  'content-form': '28rem',
  'content-feed': '38rem',
  'content-prose': '65ch',
  'content-detail': '48rem',
  'content-wide': '72rem',
  'screen-2xl': '96rem',  // outer cap for every screen (user rule)
} as const;

export const radius = {
  xs: '0.25rem',
  sm: '0.375rem',
  md: '0.5rem',
  lg: '0.75rem',
  card: '1rem',
  sheet: '1.5rem',
  full: '9999px',
} as const;

// Warm, soft elevation — never harsh grey shadows on a warm palette.
export const shadows = {
  card: '0 1px 2px rgb(26 21 18 / 0.06), 0 4px 12px rgb(26 21 18 / 0.08)',
  raised: '0 2px 4px rgb(26 21 18 / 0.08), 0 12px 28px rgb(26 21 18 / 0.14)',
  overlay: '0 8px 16px rgb(16 12 10 / 0.16), 0 24px 56px rgb(16 12 10 / 0.24)',
} as const;

export const zIndex = {
  base: 0,
  raised: 10,
  sticky: 30,
  nav: 50,
  overlay: 70,
  modal: 80,
  toast: 90,
} as const;

// ---- motion -----------------------------------------------------------------

export const motion = {
  duration: {
    fast: '120ms',
    base: '200ms',
    slow: '300ms',
    slower: '500ms',
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasized: 'cubic-bezier(0.3, 0, 0, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
  },
} as const;

export const breakpoints = {
  sm: '40rem',
  md: '48rem',
  lg: '64rem',
  xl: '80rem',
  '2xl': '96rem',
} as const;

export type Palette = typeof palette;
export type SemanticColor = keyof typeof semantic;
export type ContentWidth = keyof typeof contentWidths;
