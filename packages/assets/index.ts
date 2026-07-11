// @sos/assets — typed exports for brand assets; no magic string paths in app code (§3).
// Metro/webpack resolve require() for static assets; typed here so consumers stay clean.
declare const require: (path: string) => number;

export const images = {
  logo: require('./images/logo.png') as number, // official monogram (CRW) — black, light surfaces
  logoWhite: require('./images/logo-white.png') as number, // white variant — dark surfaces
  logoForeground: require('./images/logo-foreground.svg') as number,
} as const;

// Variable fonts (OFL): Fraunces = display serif, Inter = workhorse sans.
// Native embedding happens via the expo-font config plugin (apps/mobile/app.config.ts);
// web loads them with next/font localFont (apps/web/app/fonts.ts).
export const fonts = {
  frauncesVariable: require('./fonts/Fraunces-Variable.ttf') as number,
  frauncesItalicVariable: require('./fonts/Fraunces-Italic-Variable.ttf') as number,
  interVariable: require('./fonts/Inter-Variable.ttf') as number,
  interItalicVariable: require('./fonts/Inter-Italic-Variable.ttf') as number,
} as const;

export const icons = {} as const;
export const sounds = {} as const;
