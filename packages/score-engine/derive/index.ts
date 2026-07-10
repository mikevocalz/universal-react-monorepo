import 'server-only';
// @sos/score-engine/derive — SERVER-ONLY entry (§11.1).
// Verovio derivation (flattened SVG pages, measure geometry, timemap, note events).
// Raw MusicXML never leaves the trusted server tier.
if (typeof globalThis === 'object' && 'window' in globalThis) {
  throw new Error('@sos/score-engine/derive is server-only and must not be bundled for clients.');
}
export type DerivePlaceholder = never;
