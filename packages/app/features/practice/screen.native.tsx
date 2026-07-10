'use client';
import { ScoreCanvas } from '@sos/score-engine/canvas';
import { PracticeScreen as Shared } from './screen.shared';

export function PracticeScreen() {
  return <Shared renderCanvas={(props) => <ScoreCanvas {...props} />} />;
}
