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
  pageNumber?: number;
  pageCount?: number;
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

export function WebScoreView({
  page,
  width,
  height,
  activeMeasureId,
  activeNotes,
  watermark,
  pageNumber,
  pageCount,
}: WebScoreViewProps) {
  const vb = page.geometry.viewBox;
  const fit = Math.min(width / (vb.width || 1), height / (vb.height || 1));
  const active = activeMeasureId
    ? page.geometry.measures.find((m) => m.measureId === activeMeasureId)
    : undefined;
  const activeBeat = activeNotes?.length
    ? activeNotes.reduce(
      (box, note) => ({
        x: Math.min(box.x, note.x),
        top: Math.min(box.top, note.y),
        bottom: Math.max(box.bottom, note.y + note.height),
      }),
      { x: Number.POSITIVE_INFINITY, top: Number.POSITIVE_INFINITY, bottom: 0 },
    )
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
      {activeBeat ? (
        <div
          style={{
            position: 'absolute',
            left: activeBeat.x * fit - 2,
            top: Math.max(0, activeBeat.top * fit - 18),
            width: 4,
            height: Math.min(height, (activeBeat.bottom - activeBeat.top) * fit + 36),
            background: 'rgba(92, 26, 36, 0.78)',
            borderRadius: 999,
            boxShadow: '0 0 0 4px rgba(232, 118, 30, 0.16)',
            transition: 'left 90ms linear, top 90ms linear, height 90ms linear',
          }}
        />
      ) : null}
      <div
        style={{ position: 'absolute', inset: 0 }}
        // Derived, trusted-tier artifact — flattened + validated at derivation (§11.1)
        dangerouslySetInnerHTML={{
          __html: page.svg.replace('<svg', `<svg width="${width}" height="${height}"`),
        }}
      />
      <span style={{ ...wmStyle, left: 12, bottom: 12 }}>{watermark}</span>
      <span style={{ ...wmStyle, left: width / 4, top: height / 2 }}>{watermark}</span>
      {pageNumber ? (
        <span
          style={{
            position: 'absolute',
            right: 18,
            bottom: 12,
            color: 'rgba(22, 17, 15, 0.72)',
            fontFamily: 'serif',
            fontSize: 13,
            fontVariantNumeric: 'tabular-nums',
            pointerEvents: 'none',
          }}
        >
          {pageCount && pageCount > 1 ? `${pageNumber} / ${pageCount}` : pageNumber}
        </span>
      ) : null}
    </div>
  );
}
