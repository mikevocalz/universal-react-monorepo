'use client';
/**
 * §11.1 universal ScoreCanvas — ONE Skia implementation everywhere: GPU-backed
 * native, CanvasKit on web (loaded lazily by the consuming route, ssr:false).
 * Renders derived flattened-SVG pages (never raw MusicXML), the playback
 * cursor/measure highlight from geometry, and the license watermark layer.
 * Zoom is canvas-transform zoom of crisp vector pages (forScore-style).
 */
import { useMemo, type ReactNode } from 'react';
import {
  Canvas, ImageSVG, Skia, Group, Rect, Text as SkiaText, matchFont,
} from '@shopify/react-native-skia';
import type { DerivedPage, NoteBox } from '../artifacts.ts';

export interface ScoreCanvasProps {
  page: DerivedPage;
  /** canvas pixel size */
  width: number;
  height: number;
  /** measure id to highlight (from PracticeScheduler.currentMeasureId()) */
  activeMeasureId?: string;
  /** notes sounding right now (time-filtered by the screen) */
  activeNotes?: NoteBox[];
  /** §11.1 watermark: member name/email + timestamp on EVERY page */
  watermark: string;
  /** transform state (pinch/pan owned by the screen — rung-4 gestures) */
  scale?: number;
  translateX?: number;
  translateY?: number;
  children?: ReactNode;
}

const HIGHLIGHT = '#E8761E33'; // ember at ~20% — token-derived (theme ember-500)
const NOTE_HIGHLIGHT = '#E8761E73'; // sounding notes pop above the measure wash
const WATERMARK_COLOR = '#5C1A2426';

export function ScoreCanvas({
  page, width, height, activeMeasureId, activeNotes, watermark,
  scale = 1, translateX = 0, translateY = 0, children,
}: ScoreCanvasProps) {
  const svg = useMemo(() => Skia.SVG.MakeFromString(page.svg), [page.svg]);
  const font = useMemo(
    () => matchFont({ fontFamily: 'serif', fontSize: 14 }),
    [],
  );

  const fit = Math.min(
    width / (page.geometry.viewBox.width || 1),
    height / (page.geometry.viewBox.height || 1),
  );
  const active = activeMeasureId
    ? page.geometry.measures.find((m) => m.measureId === activeMeasureId)
    : undefined;

  return (
    <Canvas style={{ width, height }}>
      <Group
        transform={[
          { translateX }, { translateY },
          { scale: fit * scale },
        ]}
      >
        {/* readable score surface regardless of app theme (§11.1 reader spec) */}
        <Rect x={0} y={0} width={page.geometry.viewBox.width} height={page.geometry.viewBox.height} color="#FDFBF7" />
        {active ? (
          <Rect x={active.x} y={active.y} width={active.width} height={active.height} color={HIGHLIGHT} />
        ) : null}
        {(activeNotes ?? []).map((n, i) => (
          <Rect key={i} x={n.x} y={n.y} width={n.width} height={n.height} color={NOTE_HIGHLIGHT} />
        ))}
        {svg ? (
          <ImageSVG svg={svg} x={0} y={0}
            width={page.geometry.viewBox.width} height={page.geometry.viewBox.height} />
        ) : null}
        {children}
      </Group>
      {/* watermark rides the VIEWPORT, not the zoomed page — §6/§11.1 */}
      <Group transform={[{ rotate: -0.5 }]} origin={{ x: width / 2, y: height / 2 }}>
        <SkiaText x={12} y={height - 14} text={watermark} font={font} color={WATERMARK_COLOR} />
        <SkiaText x={width / 4} y={height / 2} text={watermark} font={font} color={WATERMARK_COLOR} />
      </Group>
    </Canvas>
  );
}
