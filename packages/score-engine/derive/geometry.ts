/** Measure geometry from flattened SVG: bbox per measure id, page-normalized. */

export interface MeasureBox {
  measureId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PageGeometry {
  viewBox: { width: number; height: number };
  measures: MeasureBox[];
}

const NUM_RE = /-?\d+(?:\.\d+)?/g;

/** min/max over every coordinate pair appearing in the fragment (paths,
 *  polygons, translate()) — coarse but monotonic, exactly what a cursor
 *  highlight needs. */
function bboxOf(fragment: string): { x: number; y: number; x2: number; y2: number } | null {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const coordRe = /(?:[ML](-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?))|translate\((-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)/g;
  for (let m = coordRe.exec(fragment); m; m = coordRe.exec(fragment)) {
    const x = Number(m[1] ?? m[3]);
    const y = Number(m[2] ?? m[4]);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
  }
  return minX === Infinity ? null : { x: minX, y: minY, x2: maxX, y2: maxY };
}

export function extractGeometry(flatSvg: string): PageGeometry {
  const vb = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(flatSvg);
  const viewBox = { width: Number(vb?.[1] ?? 0), height: Number(vb?.[2] ?? 0) };

  const measures: MeasureBox[] = [];
  const mRe = /<g id="([^"]+)" class="measure">/g;
  for (let m = mRe.exec(flatSvg); m; m = mRe.exec(flatSvg)) {
    // measure group ends where the next measure (or system close) starts — take
    // a generous slice; coarse bbox tolerates over-capture of trailing barlines.
    const start = m.index;
    const next = flatSvg.indexOf('class="measure"', start + 20);
    const fragment = flatSvg.slice(start, next === -1 ? start + 20000 : next);
    const box = bboxOf(fragment);
    if (box) {
      measures.push({
        measureId: m[1]!,
        x: box.x, y: box.y,
        width: box.x2 - box.x,
        height: box.y2 - box.y,
      });
    }
  }
  return { viewBox, measures };
}
