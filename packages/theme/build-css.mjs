// Emits theme.css (Tailwind v4 @theme variables) from tokens.ts — the single source.
// Run: node build-css.mjs   (theme.css is committed; CI can diff-check for drift)
import { writeFileSync } from 'node:fs';
import {
  palette, semantic, fontFamilies, typeScale, contentWidths,
  radius, shadows, zIndex, motion, breakpoints,
} from './tokens.ts';

const lines = [];
lines.push('/* GENERATED from tokens.ts — do not edit by hand. `node build-css.mjs` */');
lines.push('@theme {');

// primitive palettes
for (const [name, scale] of Object.entries(palette)) {
  if (typeof scale === 'string') {
    lines.push(`  --color-${name}: ${scale};`);
  } else {
    for (const [step, hex] of Object.entries(scale)) {
      lines.push(`  --color-${name}-${step}: ${hex};`);
    }
  }
}

// semantic colors — light-dark() gives system-following for free
for (const [name, { light, dark }] of Object.entries(semantic)) {
  lines.push(`  --color-${name}: light-dark(${light}, ${dark});`);
}

// typography
lines.push(`  --font-display: ${fontFamilies.display};`);
lines.push(`  --font-sans: ${fontFamilies.sans};`);
for (const [name, t] of Object.entries(typeScale)) {
  lines.push(`  --text-${name}: ${t.size};`);
  lines.push(`  --text-${name}--line-height: ${t.lineHeight};`);
  lines.push(`  --text-${name}--letter-spacing: ${t.tracking};`);
}

// content widths → max-w-content-* utilities
for (const [name, width] of Object.entries(contentWidths)) {
  lines.push(`  --container-${name}: ${width};`);
}

for (const [name, value] of Object.entries(radius)) {
  lines.push(`  --radius-${name}: ${value};`);
}
for (const [name, value] of Object.entries(shadows)) {
  lines.push(`  --shadow-${name}: ${value};`);
}
for (const [name, value] of Object.entries(motion.easing)) {
  lines.push(`  --ease-${name}: ${value};`);
}
for (const [name, value] of Object.entries(breakpoints)) {
  lines.push(`  --breakpoint-${name}: ${value};`);
}
lines.push('}');

// non-Tailwind-namespace vars: z-index + durations
lines.push('');
lines.push(':root {');
lines.push('  color-scheme: light dark; /* system-following default; override via [data-theme] */');
for (const [name, value] of Object.entries(zIndex)) {
  lines.push(`  --z-${name}: ${value};`);
}
for (const [name, value] of Object.entries(motion.duration)) {
  lines.push(`  --duration-${name}: ${value};`);
}
lines.push('}');
lines.push('');
lines.push('/* user override (persisted): data-theme wins over system */');
lines.push("[data-theme='light'] { color-scheme: light; }");
lines.push("[data-theme='dark'] { color-scheme: dark; }");
lines.push('');

writeFileSync(new URL('./theme.css', import.meta.url), lines.join('\n'));
console.log('theme.css written');
