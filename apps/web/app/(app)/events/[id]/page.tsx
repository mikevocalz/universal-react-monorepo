'use client';

import { use } from 'react';
import { EventDetailScreen } from '@sos/app';

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <EventDetailScreen eventId={id} />;
}
