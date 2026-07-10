/** Per-part note events: timemap timing joined with MEI pitch data (§11.1). */
import { XMLParser } from 'fast-xml-parser';

export interface TimemapEntry {
  tstamp: number;
  qstamp: number;
  tempo?: number;
  measureOn?: string;
  on?: string[];
  off?: string[];
}

export interface NoteEvent {
  id: string;
  midi: number;
  /** ms at the score's notated tempo */
  onMs: number;
  offMs: number;
  measureId: string;
}

const STEP_TO_SEMITONE: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

export function extractNoteEvents(mei: string, timemap: TimemapEntry[]): NoteEvent[] {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
  const doc = parser.parse(mei);

  // walk MEI for notes: xml:id → midi
  const midiOf = new Map<string, number>();
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (node && typeof node === 'object') {
      const rec = node as Record<string, unknown>;
      if (rec.note) {
        for (const n of Array.isArray(rec.note) ? rec.note : [rec.note]) {
          const note = n as Record<string, unknown>;
          const id = String(note['@_xml:id'] ?? '');
          const pname = String(note['@_pname'] ?? '').toLowerCase();
          const oct = Number(note['@_oct']);
          const accid = String(note['@_accid'] ?? note['@_accid.ges'] ?? '');
          if (id && pname in STEP_TO_SEMITONE && Number.isFinite(oct)) {
            let midi = 12 * (oct + 1) + STEP_TO_SEMITONE[pname]!;
            if (accid === 's') midi += 1;
            if (accid === 'f') midi -= 1;
            midiOf.set(id, midi);
          }
        }
      }
      Object.values(rec).forEach(walk);
    }
  };
  walk(doc);

  const onAt = new Map<string, { onMs: number; measureId: string }>();
  const events: NoteEvent[] = [];
  let currentMeasure = '';
  for (const entry of timemap) {
    if (entry.measureOn) currentMeasure = entry.measureOn;
    for (const id of entry.on ?? []) {
      onAt.set(id, { onMs: entry.tstamp, measureId: currentMeasure });
    }
    for (const id of entry.off ?? []) {
      const start = onAt.get(id);
      const midi = midiOf.get(id);
      if (start && midi != null) {
        events.push({ id, midi, onMs: start.onMs, offMs: entry.tstamp, measureId: start.measureId });
      }
    }
  }
  return events.sort((a, b) => a.onMs - b.onMs);
}
