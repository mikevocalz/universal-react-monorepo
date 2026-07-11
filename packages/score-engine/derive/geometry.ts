/** Measure geometry from flattened SVG: bbox per measure id, page-normalized. */

import type { PageGeometry, MeasureBox } from '../artifacts.ts';
export type { PageGeometry, MeasureBox } from '../artifacts.ts';

/** bbox over the measure's straight line segments (staff lines, barlines):
 *  their M/L coords are absolute page coords and span exactly the measure —
 *  unlike glyph translate()s, which are often group-relative and pollute a
 *  naive min/max. Precisely the rect a cursor highlight needs. */
function bboxOf(fragment: string): { x: number; y: number; x2: number; y2: number } | null {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const lineRe = /d="M(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?) L(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)"/g;
  for (let m = lineRe.exec(fragment); m; m = lineRe.exec(fragment)) {
    for (const [x, y] of [[Number(m[1]), Number(m[2])], [Number(m[3]), Number(m[4])]]) {
      if (Number.isFinite(x) && Number.isFinite(y)) {
        minX = Math.min(minX, x!); maxX = Math.max(maxX, x!);
        minY = Math.min(minY, y!); maxY = Math.max(maxY, y!);
      }
    }
  }
  return minX === Infinity ? null : { x: minX, y: minY, x2: maxX, y2: maxY };
}

/** The measure's own <g>…</g> subtree — balanced-group scan so the bbox never
 *  swallows the rest of the system (the old "generous slice" did). */
function measureFragment(svg: string, start: number): string {
  const tagRe = /<g\b[^>]*>|<\/g>/g;
  tagRe.lastIndex = start;
  let depth = 0;
  for (let t = tagRe.exec(svg); t; t = tagRe.exec(svg)) {
    if (t[0] === '</g>') {
      if (--depth === 0) return svg.slice(start, t.index + 4);
    } else if (!t[0].endsWith('/>')) depth++; // self-closing <g/> doesn't nest
  }
  return svg.slice(start, start + 20000);
}

export function extractGeometry(flatSvg: string): PageGeometry {
  const vb = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(flatSvg);
  const viewBox = { width: Number(vb?.[1] ?? 0), height: Number(vb?.[2] ?? 0) };

  // Verovio nests a definition-scale svg (its own viewBox) + a page-margin
  // translate; path coords live in THAT space. Map them into the outer viewBox.
  const inner = /class="definition-scale"[^>]*viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(flatSvg);
  const scale = inner ? viewBox.width / Number(inner[1]) : 1;
  const margin = /class="page-margin" transform="translate\((-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)"/.exec(flatSvg);
  const dx = margin ? Number(margin[1]) : 0;
  const dy = margin ? Number(margin[2]) : 0;

  const measures: MeasureBox[] = [];
  const mRe = /<g id="([^"]+)" class="measure">/g;
  for (let m = mRe.exec(flatSvg); m; m = mRe.exec(flatSvg)) {
    const box = bboxOf(measureFragment(flatSvg, m.index));
    if (box) {
      measures.push({
        measureId: m[1]!,
        x: (box.x + dx) * scale,
        y: (box.y + dy) * scale,
        width: (box.x2 - box.x) * scale,
        height: (box.y2 - box.y) * scale,
      });
    }
  }
  return { viewBox, measures };
}
