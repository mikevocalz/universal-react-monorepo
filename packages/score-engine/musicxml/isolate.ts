/**
 * §11.1 part isolation — applies mapping rules per score version. Runs inside
 * derivation only (trusted tier). String-surgery keeps MusicXML untouched
 * except for removals, so verovio sees exactly what the publisher wrote.
 */
import type { MappingRule } from '../artifacts.ts';
export type { MappingRule } from '../artifacts.ts';

const partBlockRe = (partId: string) =>
  new RegExp(`<part id="${partId}">[\\s\\S]*?</part>`, 'g');
const scorePartRe = (partId: string) =>
  new RegExp(`<score-part id="${partId}">[\\s\\S]*?</score-part>`, 'g');

/** Keep only the content mapped to `target`; other parts/voices removed. */
export function isolateTarget(musicXml: string, rules: MappingRule[], target: MappingRule['target']): string {
  const keep = rules.filter((r) => r.target === target);
  if (!keep.length) throw new Error(`no mapping rule targets ${target}`);
  const keepIds = new Set(keep.map((r) => r.partId));
  let out = musicXml;

  // 1. drop unmapped parts entirely
  for (const rule of rules) {
    if (!keepIds.has(rule.partId)) {
      out = out.replace(partBlockRe(rule.partId), '').replace(scorePartRe(rule.partId), '');
    }
  }

  // 2. inside kept shared-staff parts, drop other voices (+ their backups)
  for (const rule of keep) {
    if (rule.voice == null) continue;
    out = out.replace(partBlockRe(rule.partId), (block) => {
      let b = block.replace(/<backup>[\s\S]*?<\/backup>/g, '');
      b = b.replace(/<note>[\s\S]*?<\/note>/g, (note) => {
        const v = /<voice>(\d+)<\/voice>/.exec(note);
        return v && Number(v[1]) !== rule.voice ? '' : note;
      });
      return b;
    });
  }
  return out;
}
