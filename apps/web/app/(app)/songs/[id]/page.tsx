'use client';

import { use } from 'react';
import { SongScreen } from '@sos/app';
import { SongScorePlayer } from '../../../../components/songs/SongScorePlayer';

export default function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  if (id === 'demo') return <SongScorePlayer />;
  return <SongScreen songId={id} />;
}
