'use server';
/**
 * §11.1 trusted-tier boundary: raw MusicXML is read HERE only. At provisioning
 * this fetches score_files via the service-role gateway; until then the demo
 * fixture proves the detect → map → derive flow end-to-end.
 */
import { detectParts } from '@sos/score-engine/musicxml';
import { fixtureSeparateSATB } from '@sos/score-engine/fixtures';

export async function detectDemoParts() {
  return detectParts(fixtureSeparateSATB());
}
