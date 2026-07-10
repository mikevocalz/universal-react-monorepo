// @sos/score-engine — client half (§11.1): typed artifact contracts consumed
// by the canvas + playback layers. UI never touches raw MusicXML or Verovio;
// derivation lives behind the server-only './derive' entry.
export type {
  DerivedScore, DerivedLayout, DerivedPage, DerivedPart,
  LayoutWidth, PageGeometry, MeasureBox, NoteEvent, TimemapEntry, MappingRule,
} from './derive/index.ts';
export { LAYOUT_WIDTHS } from './types.ts';
export { PracticeScheduler, type AudioContextLike, type MixState, type PartTarget, type LoopRange } from './playback/index.ts';
