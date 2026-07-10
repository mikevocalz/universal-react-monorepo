// Derives the SATB fixture into a committed demo artifact so the practice
// reader works end-to-end before the backend is provisioned (§11.1 seed score).
import { writeFileSync } from 'node:fs';
import { deriveScore } from '../../packages/score-engine/derive/index.ts';
import { fixtureSeparateSATB } from '../../packages/score-engine/fixtures/generate.ts';

const rules = [
  { partId: 'P1', target: 'soprano' },
  { partId: 'P2', target: 'alto' },
  { partId: 'P3', target: 'tenor' },
  { partId: 'P4', target: 'bass' },
];
const derived = await deriveScore(fixtureSeparateSATB(), rules);
writeFileSync(
  'packages/app/practice/demo-score.json',
  JSON.stringify({ title: 'Seed Chorale (demo)', ...derived }),
);
console.log('demo score derived:',
  derived.layouts.map((l) => `${l.width}:${l.pages.length}p`).join(' '),
  '| parts:', derived.parts.map((p) => p.target).join(','));
