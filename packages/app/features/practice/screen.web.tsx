'use client';
import { WebScoreView } from '@sos/score-engine/web-view';
import { PracticeScreen as Shared } from './screen.shared';

export function PracticeScreen() {
  return <Shared renderCanvas={(props) => <WebScoreView {...props} />} />;
}
