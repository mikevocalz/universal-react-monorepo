'use client';
/**
 * PLATFORM FORK — justification (§7/§11.1): P1 web reader renders the derived
 * pages with the browser's native SVG engine (the artifacts ARE flattened
 * SVG); highlight + watermark are positioned from the same geometry JSON the
 * Skia canvas uses, so the artifact contract stays identical. CanvasKit
 * arrives with P2 ink annotations.
 */
import type { CSSProperties } from 'react';
import type { DerivedPage, NoteBox } from '../artifacts.ts';

export interface WebScoreViewProps {
  page: DerivedPage;
  width: number;
  height: number;
  activeMeasureId?: string;
  /** notes sounding right now (time-filtered by the screen) */
  activeNotes?: NoteBox[];
  watermark: string;
}

const wmStyle: CSSProperties = {
  position: 'absolute',
  color: 'rgba(92, 26, 36, 0.15)',
  fontFamily: 'serif',
  fontSize: 14,
  pointerEvents: 'none',
  transform: 'rotate(-6deg)',
  whiteSpace: 'nowrap',
};

export function WebScoreView({ page, width, height, activeMeasureId, activeNotes, watermark }: WebScoreViewProps) {
  const vb = page.geometry.viewBox;
  const fit = Math.min(width / (vb.width || 1), height / (vb.height || 1));
  const active = activeMeasureId
    ? page.geometry.measures.find((m) => m.measureId === activeMeasureId)
    : undefined;

  return (
    <div style={{ position: 'relative', width, height, background: '#FDFBF7', overflow: 'hidden' }}>
      {active ? (
        <div
          style={{
            position: 'absolute',
            left: active.x * fit,
            top: active.y * fit,
            width: active.width * fit,
            height: active.height * fit,
            background: 'rgba(232, 118, 30, 0.2)',
            borderRadius: 4,
            transition: 'left 120ms linear',
          }}
        />
      ) : null}
      {(activeNotes ?? []).map((n, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: n.x * fit,
            top: n.y * fit,
            width: n.width * fit,
            height: n.height * fit,
            background: 'rgba(232, 118, 30, 0.45)',
            borderRadius: 999,
          }}
        />
      ))}
      <div
        style={{ position: 'absolute', inset: 0 }}
        // Derived, trusted-tier artifact — flattened + validated at derivation (§11.1)
        dangerouslySetInnerHTML={{
          __html: page.svg.replace('<svg', `<svg width="${width}" height="${height}"`),
        }}
      />
      <span style={{ ...wmStyle, left: 12, bottom: 12 }}>{watermark}</span>
      <span style={{ ...wmStyle, left: width / 4, top: height / 2 }}>{watermark}</span>
    </div>
  );
}
