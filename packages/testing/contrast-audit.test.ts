/**
 * §12 accessibility: automated WCAG contrast audit of the theme's semantic
 * pairings in BOTH themes. Text pairs need 4.5:1 (AA); UI affordances 3:1.
 * Failures name the token pair — fix the token, never the component.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palette, semantic } from '../theme/tokens.ts';

function luminance(hex: string): number {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function ratio(fg: string, bg: string): number {
  const [l1, l2] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (l1! + 0.05) / (l2! + 0.05);
}

type Mode = 'light' | 'dark';
const pair = (fg: keyof typeof semantic, bg: keyof typeof semantic, mode: Mode) =>
  ratio(semantic[fg][mode], semantic[bg][mode]);

const TEXT_PAIRS: [keyof typeof semantic, keyof typeof semantic][] = [
  ['text', 'surface'],
  ['text', 'surface-raised'],
  ['text', 'surface-sunken'],
  ['text-muted', 'surface'],
  ['text-muted', 'surface-raised'],
  ['on-primary', 'primary'],
  ['on-accent', 'accent'],
  ['on-danger', 'danger'],
];

for (const mode of ['light', 'dark'] as const) {
  test(`AA text contrast (4.5:1) — ${mode} mode`, () => {
    for (const [fg, bg] of TEXT_PAIRS) {
      const r = pair(fg, bg, mode);
      assert.ok(r >= 4.5, `${fg} on ${bg} (${mode}) = ${r.toFixed(2)}:1 — below 4.5:1`);
    }
  });

  test(`focus affordance contrast (3:1) — ${mode} mode`, () => {
    const focus = ratio(semantic.focus[mode], semantic.surface[mode]);
    assert.ok(focus >= 3, `focus ring on surface (${mode}) = ${focus.toFixed(2)}:1 — below 3:1`);
  });
}

test('brand accents on burgundy hero surfaces stay readable', () => {
  assert.ok(ratio(palette.ink[50], palette.burgundy[900]) >= 4.5, 'ink-50 on burgundy-900');
  assert.ok(ratio(palette.ember[400], palette.burgundy[900]) >= 3, 'ember-400 on burgundy-900');
  assert.ok(ratio(palette.ink[200], palette.burgundy[900]) >= 4.5, 'ink-200 on burgundy-900');
});
