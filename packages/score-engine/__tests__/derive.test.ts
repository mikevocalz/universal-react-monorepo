/**
 * §11.1 P1 acceptance (stage A): all five canonical fixtures derive —
 * flattened pages pass the Skia-subset validation, geometry tracks measures,
 * timemap is monotonic, and part isolation yields pitch-correct note events.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveScore, detectParts, LAYOUT_WIDTHS } from '../derive/index.ts';
import { ALL_FIXTURES, fixtureSharedTreble, fixturePianoVocal } from '../fixtures/generate.ts';
import type { MappingRule } from '../musicxml/isolate.ts';

const MIDI = { C5: 72, D5: 74, E5: 76, A4: 69, B4: 71, C3: 48, D3: 50, E3: 52 } as const;

test('all five canonical fixtures derive clean at every layout width', async () => {
  for (const [name, make] of Object.entries(ALL_FIXTURES)) {
    const derived = await deriveScore(make());
    assert.equal(derived.layouts.length, Object.keys(LAYOUT_WIDTHS).length, name);
    for (const layout of derived.layouts) {
      assert.ok(layout.pages.length >= 1, `${name}/${layout.width}: no pages`);
      for (const page of layout.pages) {
        // Skia subset: flattenSvg throws on leftovers; belt-and-suspenders here
        assert.ok(!page.svg.includes('<use'), `${name}: <use> survived`);
        assert.ok(!page.svg.includes('<text'), `${name}: <text> survived`);
        assert.ok(page.geometry.viewBox.width > 0, `${name}: empty viewBox`);
        assert.ok(page.geometry.measures.length >= 1, `${name}: no measure geometry`);
      }
    }
    // 4 measures per fixture, monotonic timemap
    const stamps = derived.timemap.map((t) => t.tstamp);
    assert.deepEqual(stamps, [...stamps].sort((a, b) => a - b), `${name}: timemap not monotonic`);
    const measures = derived.timemap.filter((t) => t.measureOn).length;
    assert.equal(measures, 4, `${name}: expected 4 measures, saw ${measures}`);
  }
});

test('detection: five cases yield the §11.1 shapes the mapping UI needs', () => {
  const satb = detectParts(ALL_FIXTURES['separate-satb']());
  assert.equal(satb.length, 4);
  assert.deepEqual(satb.map((p) => p.guess), ['soprano', 'alto', 'tenor', 'bass']);

  const shared = detectParts(fixtureSharedTreble());
  assert.equal(shared.length, 1);
  assert.deepEqual(shared[0]!.voices, [1, 2]);

  const piano = detectParts(fixturePianoVocal());
  const pianoPart = piano.find((p) => p.guess === 'piano');
  assert.ok(pianoPart && pianoPart.staves === 2, 'piano reduction staves detected');

  const unlabeled = detectParts(ALL_FIXTURES.unlabeled());
  assert.ok(unlabeled.every((p) => p.name === '' && p.guess === undefined),
    'case 5 must arrive unguessed — manual mapping required');
});

test('voice isolation: shared treble staff splits into pitch-correct S and A', async () => {
  const rules: MappingRule[] = [
    { partId: 'P1', voice: 1, target: 'soprano' },
    { partId: 'P1', voice: 2, target: 'alto' },
  ];
  const derived = await deriveScore(fixtureSharedTreble(), rules);
  const soprano = derived.parts.find((p) => p.target === 'soprano');
  const alto = derived.parts.find((p) => p.target === 'alto');
  assert.ok(soprano && alto);
  assert.deepEqual(
    soprano!.noteEvents.map((e) => e.midi),
    [MIDI.C5, MIDI.D5, MIDI.E5, MIDI.D5],
  );
  assert.deepEqual(
    alto!.noteEvents.map((e) => e.midi),
    [MIDI.A4, MIDI.B4, MIDI.C5, MIDI.B4],
  );
});

test('part isolation: SATB fixture yields a bass-only part with correct pitches', async () => {
  const rules: MappingRule[] = [
    { partId: 'P1', target: 'soprano' }, { partId: 'P2', target: 'alto' },
    { partId: 'P3', target: 'tenor' }, { partId: 'P4', target: 'bass' },
  ];
  const derived = await deriveScore(ALL_FIXTURES['separate-satb'](), rules);
  const bass = derived.parts.find((p) => p.target === 'bass');
  assert.ok(bass);
  assert.deepEqual(bass!.noteEvents.map((e) => e.midi), [MIDI.C3, MIDI.D3, MIDI.E3, MIDI.D3]);
  // full-score events always derivable (§11.1 fallback path)
  const full = derived.parts.find((p) => p.target === ('full' as never));
  assert.ok(full && full.noteEvents.length === 16, 'full score = 4 parts × 4 notes');
});

test('note events carry measure linkage for cursor highlights', async () => {
  const derived = await deriveScore(ALL_FIXTURES['separate-satb']());
  const full = derived.parts[0]!;
  const measureIds = new Set(derived.timemap.filter((t) => t.measureOn).map((t) => t.measureOn));
  assert.ok(full.noteEvents.every((e) => measureIds.has(e.measureId)));
});
