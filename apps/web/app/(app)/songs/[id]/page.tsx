'use client';

import { use } from 'react';
import { SongScreen } from '@sos/app';

export default function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <SongScreen songId={id} />;
}
