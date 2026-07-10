/**
 * §11.1 fixture generator — emits MusicXML 4.0 from a compact spec so the five
 * canonical part-mapping cases stay readable and editable.
 */

export interface VoiceSpec {
  voice: number;
  /** pitches as "C4".."B5"; one per measure beat-1 whole note (P1 simplicity) */
  pitches: string[];
  staff?: number;
}

export interface PartSpec {
  id: string;
  name: string;
  clef: 'treble' | 'bass';
  staves?: number;
  voices: VoiceSpec[];
}

const STEP_RE = /^([A-G])(\d)$/;

function noteXml(pitch: string, voice: number, staff?: number): string {
  const m = STEP_RE.exec(pitch);
  if (!m) throw new Error(`bad pitch ${pitch}`);
  return [
    '<note>',
    `<pitch><step>${m[1]}</step><octave>${m[2]}</octave></pitch>`,
    '<duration>4</duration>',
    `<voice>${voice}</voice>`,
    '<type>whole</type>',
    staff ? `<staff>${staff}</staff>` : '',
    '</note>',
  ].join('');
}

function clefXml(clef: 'treble' | 'bass', number?: number): string {
  const attrs = number ? ` number="${number}"` : '';
  return clef === 'treble'
    ? `<clef${attrs}><sign>G</sign><line>2</line></clef>`
    : `<clef${attrs}><sign>F</sign><line>4</line></clef>`;
}

export function buildMusicXml(parts: PartSpec[], measures = 4): string {
  const partList = parts
    .map((p) => `<score-part id="${p.id}"><part-name>${p.name}</part-name></score-part>`)
    .join('');

  const bodies = parts.map((p) => {
    const staves = p.staves ?? 1;
    const ms = Array.from({ length: measures }, (_, mi) => {
      const attrs = mi === 0
        ? '<attributes><divisions>1</divisions><key><fifths>0</fifths></key>' +
          '<time><beats>4</beats><beat-type>4</beat-type></time>' +
          (staves > 1 ? `<staves>${staves}</staves>${clefXml('treble', 1)}${clefXml('bass', 2)}`
                      : clefXml(p.clef)) +
          '</attributes>'
        : '';
      const voiceChunks = p.voices.map((v, vi) => {
        const note = noteXml(v.pitches[mi % v.pitches.length]!, v.voice, staves > 1 ? v.staff : undefined);
        return vi > 0 ? `<backup><duration>4</duration></backup>${note}` : note;
      });
      return `<measure number="${mi + 1}">${attrs}${voiceChunks.join('')}</measure>`;
    }).join('');
    return `<part id="${p.id}">${ms}</part>`;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0"><part-list>${partList}</part-list>${bodies}</score-partwise>`;
}

// ---- the five §11.1 canonical cases -----------------------------------------

/** 1. Separate parts named S/A/T/B. */
export const fixtureSeparateSATB = () =>
  buildMusicXml([
    { id: 'P1', name: 'Soprano', clef: 'treble', voices: [{ voice: 1, pitches: ['C5', 'D5', 'E5', 'D5'] }] },
    { id: 'P2', name: 'Alto', clef: 'treble', voices: [{ voice: 1, pitches: ['A4', 'B4', 'C5', 'B4'] }] },
    { id: 'P3', name: 'Tenor', clef: 'bass', voices: [{ voice: 1, pitches: ['E4', 'F4', 'G4', 'F4'] }] },
    { id: 'P4', name: 'Bass', clef: 'bass', voices: [{ voice: 1, pitches: ['C3', 'D3', 'E3', 'D3'] }] },
  ]);

/** 2. Soprano/alto sharing a treble staff as voices. */
export const fixtureSharedTreble = () =>
  buildMusicXml([
    {
      id: 'P1', name: 'Women', clef: 'treble',
      voices: [
        { voice: 1, pitches: ['C5', 'D5', 'E5', 'D5'] },
        { voice: 2, pitches: ['A4', 'B4', 'C5', 'B4'] },
      ],
    },
  ]);

/** 3. Tenor/bass sharing a bass staff as voices. */
export const fixtureSharedBass = () =>
  buildMusicXml([
    {
      id: 'P1', name: 'Men', clef: 'bass',
      voices: [
        { voice: 1, pitches: ['E4', 'F4', 'G4', 'F4'] },
        { voice: 2, pitches: ['C3', 'D3', 'E3', 'D3'] },
      ],
    },
  ]);

/** 4. Piano reduction + vocal staves. */
export const fixturePianoVocal = () =>
  buildMusicXml([
    { id: 'P1', name: 'Soprano', clef: 'treble', voices: [{ voice: 1, pitches: ['C5', 'D5', 'E5', 'D5'] }] },
    { id: 'P2', name: 'Bass', clef: 'bass', voices: [{ voice: 1, pitches: ['C3', 'D3', 'E3', 'D3'] }] },
    {
      id: 'P3', name: 'Piano', clef: 'treble', staves: 2,
      voices: [
        { voice: 1, staff: 1, pitches: ['E4', 'F4', 'G4', 'F4'] },
        { voice: 5, staff: 2, pitches: ['C2', 'D2', 'E2', 'D2'] },
      ],
    },
  ]);

/** 5. Unlabeled parts requiring manual mapping. */
export const fixtureUnlabeled = () =>
  buildMusicXml([
    { id: 'P1', name: '', clef: 'treble', voices: [{ voice: 1, pitches: ['C5', 'D5', 'E5', 'D5'] }] },
    { id: 'P2', name: '', clef: 'treble', voices: [{ voice: 1, pitches: ['A4', 'B4', 'C5', 'B4'] }] },
    { id: 'P3', name: '', clef: 'bass', voices: [{ voice: 1, pitches: ['E4', 'F4', 'G4', 'F4'] }] },
    { id: 'P4', name: '', clef: 'bass', voices: [{ voice: 1, pitches: ['C3', 'D3', 'E3', 'D3'] }] },
  ]);

export const ALL_FIXTURES = {
  'separate-satb': fixtureSeparateSATB,
  'shared-treble': fixtureSharedTreble,
  'shared-bass': fixtureSharedBass,
  'piano-vocal': fixturePianoVocal,
  unlabeled: fixtureUnlabeled,
} as const;
