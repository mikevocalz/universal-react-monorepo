'use client';
import { useRouter } from 'solito/navigation';
import { ResourcesScreen as Shared } from './screen.shared';

const testSheetMusic = [
  {
    id: 'free-sheet-music-test',
    kind: 'file' as const,
    title: 'Free sheet music test',
    fileType: 'pdf',
    sizeBytes: 519_613,
    url: '/download/free.pdf',
  },
];

export function ResourcesScreen() {
  const router = useRouter();
  return (
    <Shared
      onOpenSong={(id) => router.push(`/songs/${id}`)}
      onOpenDocuments={() => router.push('/documents')}
      onOpenFile={(url) => window.open(url, '_blank', 'noopener')}
      testSheetMusic={testSheetMusic}
    />
  );
}
