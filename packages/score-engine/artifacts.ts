/**
 * §11.1 derived-artifact contracts — dependency-free so the CLIENT half
 * (canvas/playback/screens) can type against them without ever importing the
 * server-only derivation pipeline.
 */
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
  onMs: number;
  offMs: number;
  measureId: string;
}

export interface MeasureBox {
  measureId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Notehead box keyed by TIME, not id — Verovio ids are unstable across
 *  renders, so the client highlights active notes by `onMs <= t < offMs`. */
export interface NoteBox {
  x: number;
  y: number;
  width: number;
  height: number;
  onMs: number;
  offMs: number;
}

export interface PageGeometry {
  viewBox: { width: number; height: number };
  measures: MeasureBox[];
  notes?: NoteBox[];
}

export interface MappingRule {
  partId: string;
  voice?: number;
  staff?: number;
  target: 'soprano' | 'alto' | 'tenor' | 'bass' | 'piano' | 'solo' | 'ignore';
}

export interface DerivedPage {
  svg: string;
  geometry: PageGeometry;
}

export interface DerivedLayout {
  width: 'phone' | 'tablet' | 'desktop';
  pages: DerivedPage[];
}

export interface DerivedPart {
  target: MappingRule['target'] | 'full' | 'accompaniment';
  noteEvents: NoteEvent[];
}

export interface DerivedScore {
  layouts: DerivedLayout[];
  timemap: TimemapEntry[];
  parts: DerivedPart[];
  warnings: string[];
}
