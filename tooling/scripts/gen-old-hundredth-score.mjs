// Derives a public-domain SATB hymn excerpt into the committed score artifact
// used by the web Resources player.
import { writeFileSync } from 'node:fs';
import { deriveScore } from '../../packages/score-engine/derive/index.ts';

const PARTS = [
  {
    id: 'P1',
    name: 'Soprano',
    clef: 'treble',
    measures: [
      ['G4', 'G4', 'A4', 'B4'],
      ['D5', 'B4', 'A4', 'G4'],
      ['E5', 'D5', 'C5', 'B4'],
      ['A4', 'B4', 'A4', 'G4'],
      ['G4', 'B4', 'D5', 'D5'],
      ['E5', 'D5', 'B4', 'A4'],
      ['G4', 'A4', 'B4', 'G4'],
      ['A4', 'F#4', 'G4', 'G4'],
    ],
  },
  {
    id: 'P2',
    name: 'Alto',
    clef: 'treble',
    measures: [
      ['D4', 'E4', 'F#4', 'G4'],
      ['B4', 'G4', 'F#4', 'D4'],
      ['C5', 'B4', 'A4', 'G4'],
      ['F#4', 'G4', 'F#4', 'D4'],
      ['E4', 'G4', 'B4', 'B4'],
      ['C5', 'B4', 'G4', 'F#4'],
      ['E4', 'F#4', 'G4', 'E4'],
      ['F#4', 'D4', 'D4', 'D4'],
    ],
  },
  {
    id: 'P3',
    name: 'Tenor',
    clef: 'bass',
    measures: [
      ['B3', 'C4', 'D4', 'D4'],
      ['G4', 'D4', 'D4', 'B3'],
      ['G4', 'G4', 'E4', 'D4'],
      ['D4', 'D4', 'D4', 'B3'],
      ['C4', 'D4', 'G4', 'G4'],
      ['G4', 'G4', 'D4', 'D4'],
      ['C4', 'D4', 'D4', 'B3'],
      ['D4', 'A3', 'B3', 'B3'],
    ],
  },
  {
    id: 'P4',
    name: 'Bass',
    clef: 'bass',
    measures: [
      ['G2', 'C3', 'D3', 'G3'],
      ['G2', 'G3', 'D3', 'G2'],
      ['C3', 'G2', 'A2', 'B2'],
      ['D3', 'G2', 'D3', 'G2'],
      ['C3', 'G2', 'G3', 'D3'],
      ['C3', 'G2', 'G3', 'D3'],
      ['C3', 'D3', 'G2', 'E3'],
      ['D3', 'D3', 'G2', 'G2'],
    ],
  },
];

function noteXml(pitch) {
  const match = /^([A-G])(#?)(\d)$/.exec(pitch);
  if (!match) throw new Error(`bad pitch ${pitch}`);
  const [, step, sharp, octave] = match;
  return [
    '<note>',
    `<pitch><step>${step}</step>${sharp ? '<alter>1</alter>' : ''}<octave>${octave}</octave></pitch>`,
    '<duration>1</duration>',
    '<voice>1</voice>',
    '<type>quarter</type>',
    '</note>',
  ].join('');
}

function clefXml(clef) {
  return clef === 'treble'
    ? '<clef><sign>G</sign><line>2</line></clef>'
    : '<clef><sign>F</sign><line>4</line></clef>';
}

function buildMusicXml() {
  const partList = PARTS
    .map((part) => `<score-part id="${part.id}"><part-name>${part.name}</part-name></score-part>`)
    .join('');
  const partBodies = PARTS.map((part) => {
    const measures = part.measures.map((measure, index) => {
      const attrs = index === 0
        ? '<attributes><divisions>1</divisions><key><fifths>1</fifths></key>' +
          '<time><beats>4</beats><beat-type>4</beat-type></time>' +
          clefXml(part.clef) +
          '</attributes>'
        : '';
      return `<measure number="${index + 1}">${attrs}${measure.map(noteXml).join('')}</measure>`;
    }).join('');
    return `<part id="${part.id}">${measures}</part>`;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <work><work-title>Old Hundredth</work-title></work>
  <identification><creator type="composer">Louis Bourgeois, public domain</creator></identification>
  <part-list>${partList}</part-list>
  ${partBodies}
</score-partwise>`;
}

const rules = [
  { partId: 'P1', target: 'soprano' },
  { partId: 'P2', target: 'alto' },
  { partId: 'P3', target: 'tenor' },
  { partId: 'P4', target: 'bass' },
];

const derived = await deriveScore(buildMusicXml(), rules);
writeFileSync(
  'packages/app/practice/old-hundredth-satb.json',
  JSON.stringify({ title: 'Old Hundredth (SATB)', ...derived }),
);
console.log('old hundredth score derived:',
  derived.layouts.map((layout) => `${layout.width}:${layout.pages.length}p`).join(' '),
  '| parts:', derived.parts.map((part) => `${part.target}:${part.noteEvents.length}`).join(','));
