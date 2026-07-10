/**
 * Flatten verovio SVG into Skia's SVG subset (§11.1): <use> refs inlined from
 * <defs>, <text> stripped (P1 fixtures carry no lyrics; text→path lands with
 * the P2 font pipeline), xlink noise removed. Validated after flattening —
 * a leftover <use>/<text> is a derivation FAILURE, not a client workaround.
 */

export interface FlattenResult {
  svg: string;
  warnings: string[];
}

export function flattenSvg(svg: string): FlattenResult {
  const warnings: string[] = [];

  // collect defs: <g id="...">...</g> inside <defs>
  const defs = new Map<string, string>();
  const defsBlock = /<defs>([\s\S]*?)<\/defs>/.exec(svg)?.[1] ?? '';
  const defRe = /<g id="([^"]+)">([\s\S]*?)<\/g>/g;
  for (let m = defRe.exec(defsBlock); m; m = defRe.exec(defsBlock)) {
    defs.set(m[1]!, m[2]!);
  }

  let out = svg.replace(/<defs>[\s\S]*?<\/defs>/, '');

  // inline every <use>
  out = out.replace(/<use ([^>]*?)\/>/g, (_whole, attrs: string) => {
    const href = /(?:xlink:)?href="#([^"]+)"/.exec(attrs)?.[1];
    const transform = /transform="([^"]+)"/.exec(attrs)?.[1];
    const body = href ? defs.get(href) : undefined;
    if (!body) {
      warnings.push(`unresolvable use ref: ${href ?? attrs.slice(0, 40)}`);
      return '';
    }
    return `<g${transform ? ` transform="${transform}"` : ''}>${body}</g>`;
  });

  // strip text (invisible verovio scaffolding in P1; recorded as warning if visible)
  out = out.replace(/<text([^>]*)>[\s\S]*?<\/text>/g, (_w, attrs: string) => {
    if (!/font-size="0px"/.test(attrs)) warnings.push('visible <text> dropped');
    return '';
  });

  // subset hygiene
  out = out.replace(/\s?xmlns:xlink="[^"]*"/g, '').replace(/\s?xlink:title="[^"]*"/g, '');

  if (/<use[\s>]/.test(out)) throw new Error('flatten failed: <use> survived');
  if (/<text[\s>]/.test(out)) throw new Error('flatten failed: <text> survived');
  return { svg: out, warnings };
}
