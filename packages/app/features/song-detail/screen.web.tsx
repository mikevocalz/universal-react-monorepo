'use client';
import { SongDetailScreen as Shared } from './screen.shared';

export function SongDetailScreen({ songId }: { songId: string }) {
  // Browser PDF viewer ships zoom/search/print natively.
  return <Shared songId={songId} onOpenPdf={(url) => window.open(url, '_blank', 'noopener')} />;
}
