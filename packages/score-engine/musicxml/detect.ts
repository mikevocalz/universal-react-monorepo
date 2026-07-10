/**
 * §11.1 part detection — feeds the admin Part Mapping screen. Never assume
 * scores label parts correctly: names may be empty (case 5).
 */
import { XMLParser } from 'fast-xml-parser';

export interface DetectedPart {
  partId: string;
  name: string;
  staves: number;
  voices: number[];
  /** naive name-based guess for the mapping UI to prefill (never trusted) */
  guess?: 'soprano' | 'alto' | 'tenor' | 'bass' | 'piano';
}

const GUESSES: [RegExp, DetectedPart['guess']][] = [
  [/sopran/i, 'soprano'], [/alto|alti/i, 'alto'], [/tenor/i, 'tenor'],
  [/bass|baß/i, 'bass'], [/piano|klavier|accomp/i, 'piano'],
];

const asArray = <T>(v: T | T[] | undefined): T[] => (v == null ? [] : Array.isArray(v) ? v : [v]);

export function detectParts(musicXml: string): DetectedPart[] {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
  const doc = parser.parse(musicXml);
  const score = doc['score-partwise'];
  if (!score) throw new Error('not a score-partwise MusicXML document');

  const names = new Map<string, string>();
  for (const sp of asArray(score['part-list']?.['score-part'])) {
    names.set(String(sp['@_id']), String(sp['part-name'] ?? '').trim());
  }

  return asArray(score.part).map((part: Record<string, unknown>) => {
    const partId = String(part['@_id']);
    const name = names.get(partId) ?? '';
    const voices = new Set<number>();
    let staves = 1;
    for (const measure of asArray(part.measure as never)) {
      const m = measure as Record<string, unknown>;
      for (const attrs of asArray(m.attributes as never)) {
        const st = Number((attrs as Record<string, unknown>).staves);
        if (Number.isFinite(st) && st > staves) staves = st;
      }
      for (const note of asArray(m.note as never)) {
        const v = Number((note as Record<string, unknown>).voice);
        if (Number.isFinite(v)) voices.add(v);
      }
    }
    const guess = GUESSES.find(([re]) => re.test(name))?.[1];
    return { partId, name, staves, voices: [...voices].sort((a, b) => a - b), guess };
  });
}
