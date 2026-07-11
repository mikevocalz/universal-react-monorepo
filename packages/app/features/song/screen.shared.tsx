'use client';
import { PracticeScreen } from '../practice/screen';
import { SongDetailScreen } from '../song-detail/screen';

/** Songs open WITH the music (user design): the demo score opens the
 *  follow-along reader; catalogued songs open the album page (which gains the
 *  reader per-song once derived scores exist at provisioning). */
export function SongScreen({ songId }: { songId: string }) {
  if (songId === 'demo') return <PracticeScreen />;
  return <SongDetailScreen songId={songId} />;
}
