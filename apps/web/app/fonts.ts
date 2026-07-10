import localFont from 'next/font/local';

// Brand fonts from packages/assets (§13.2: one font source, two loaders —
// expo-font plugin on native, next/font localFont here).
export const fraunces = localFont({
  src: [
    { path: '../../../packages/assets/fonts/Fraunces-Variable.ttf', style: 'normal' },
    { path: '../../../packages/assets/fonts/Fraunces-Italic-Variable.ttf', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
});

export const inter = localFont({
  src: [
    { path: '../../../packages/assets/fonts/Inter-Variable.ttf', style: 'normal' },
    { path: '../../../packages/assets/fonts/Inter-Italic-Variable.ttf', style: 'italic' },
  ],
  variable: '--font-sans',
  display: 'swap',
});
