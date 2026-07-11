import 'server-only';
/**
 * @sos/score-engine/derive — SERVER-ONLY entry (§11.1). Verovio runs HERE, at
 * upload/mapping time in the trusted tier; clients only ever receive these
 * derived, watermarkable artifacts. Raw MusicXML never leaves this boundary.
 */
import createVerovioModule from 'verovio/wasm';
import { VerovioToolkit } from 'verovio/esm';
import { flattenSvg } from './flatten.ts';
import { extractGeometry, type PageGeometry } from './geometry.ts';
import { extractNoteEvents, type NoteEvent, type TimemapEntry } from './notes.ts';
import { isolateTarget, type MappingRule } from '../musicxml/isolate.ts';

export type { PageGeometry, MeasureBox } from './geometry.ts';
export type { NoteEvent, TimemapEntry } from './notes.ts';
export type { MappingRule } from '../musicxml/isolate.ts';
export { detectParts, type DetectedPart } from '../musicxml/detect.ts';

export { LAYOUT_WIDTHS, type LayoutWidth } from '../types.ts';
import { LAYOUT_WIDTHS, type LayoutWidth } from '../types.ts';

export type {
  DerivedScore, DerivedLayout, DerivedPage, DerivedPart,
} from '../artifacts.ts';
import type {
  DerivedScore, DerivedLayout, DerivedPage, DerivedPart,
} from '../artifacts.ts';

function canonicalizeMeasures(timemap: TimemapEntry[]): TimemapEntry[] {
  let n = 0;
  for (const entry of timemap) {
    if (entry.measureOn) entry.measureOn = `m${++n}`;
  }
  return timemap;
}

let toolkitPromise: Promise<VerovioToolkit> | null = null;
async function getToolkit(): Promise<VerovioToolkit> {
  toolkitPromise ??= createVerovioModule().then((m) => new VerovioToolkit(m));
  return toolkitPromise;
}

const BASE_OPTIONS = {
  adjustPageHeight: true,
  svgViewBox: true,
  header: 'none',
  footer: 'none',
  breaks: 'auto',
  scale: 40,
} as const;

function renderLayout(tk: VerovioToolkit, musicXml: string, pageWidth: number, warnings: string[]): DerivedPage[] {
  tk.setOptions({ ...BASE_OPTIONS, pageWidth });
  if (!tk.loadData(musicXml)) throw new Error('verovio failed to load score');
  // note on/off times from THIS load — the only render whose ids match the SVG
  const tm = tk.renderToTimemap({ includeMeasures: true, includeRests: true }) as TimemapEntry[];
  const lastMs = tm.at(-1)?.tstamp ?? 0;
  const noteTimes = new Map<string, { onMs: number; offMs: number }>();
  for (const entry of tm) {
    for (const id of entry.on ?? []) noteTimes.set(id, { onMs: entry.tstamp, offMs: lastMs });
    for (const id of entry.off ?? []) {
      const n = noteTimes.get(id);
      if (n) n.offMs = entry.tstamp;
    }
  }
  const pages: DerivedPage[] = [];
  for (let p = 1; p <= tk.getPageCount(); p++) {
    const flat = flattenSvg(tk.renderToSVG(p));
    warnings.push(...flat.warnings);
    pages.push({ svg: flat.svg, geometry: extractGeometry(flat.svg, noteTimes) });
  }
  return pages;
}

/**
 * Full derivation: flattened pages at every layout width, timemap, and — when
 * mapping rules are provided — per-part note events for the practice player.
 */
export async function deriveScore(
  musicXml: string,
  rules: MappingRule[] = [],
): Promise<DerivedScore> {
  const tk = await getToolkit();
  const warnings: string[] = [];

  const layouts: DerivedLayout[] = (
    Object.entries(LAYOUT_WIDTHS) as [LayoutWidth, number][]
  ).map(([width, px]) => ({ width, pages: renderLayout(tk, musicXml, px, warnings) }));

  // Verovio regenerates random xml:ids on EVERY loadData, so the timemap's
  // measure ids never match any layout's geometry ids. Canonicalize both to
  // document-order "m1", "m2", … — the one id space the cursor can join on.
  for (const layout of layouts) {
    let n = 0;
    for (const page of layout.pages) {
      for (const box of page.geometry.measures) box.measureId = `m${++n}`;
    }
  }

  // timemap + full-score events from the tablet layout load (already loaded last;
  // reload deterministically to be explicit)
  tk.setOptions({ ...BASE_OPTIONS, pageWidth: LAYOUT_WIDTHS.tablet });
  tk.loadData(musicXml);
  const timemap = canonicalizeMeasures(
    tk.renderToTimemap({ includeMeasures: true, includeRests: true }) as TimemapEntry[],
  );
  const fullMei = tk.getMEI({ noLayout: true });

  const parts: DerivedPart[] = [
    { target: 'full' as never, noteEvents: extractNoteEvents(fullMei, timemap) },
  ];

  const targets = [...new Set(rules.filter((r) => r.target !== 'ignore').map((r) => r.target))];
  for (const target of targets) {
    const isolated = isolateTarget(musicXml, rules, target);
    tk.loadData(isolated);
    const partTimemap = canonicalizeMeasures(
      tk.renderToTimemap({ includeMeasures: true, includeRests: true }) as TimemapEntry[],
    );
    const partMei = tk.getMEI({ noLayout: true });
    parts.push({ target, noteEvents: extractNoteEvents(partMei, partTimemap) });
  }

  return { layouts, timemap, parts, warnings };
}
