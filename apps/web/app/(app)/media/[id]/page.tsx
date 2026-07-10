'use client';

import { use } from 'react';
import { VideoScreen } from '@sos/app';

export default function MediaItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <VideoScreen mediaId={id} />;
}
