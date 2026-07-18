'use client';
import { useRouter } from 'solito/navigation';
import { MediaScreen as Shared } from './screen.shared';

export function MediaScreen() {
  const router = useRouter();
  return <Shared onOpenVideo={(id) => router.push(`/member/media/${id}`)} />;
}
