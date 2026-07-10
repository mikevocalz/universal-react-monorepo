'use client';

import { use } from 'react';
import { SongDetailScreen } from '@sos/app';

export default function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <SongDetailScreen songId={id} />;
}
