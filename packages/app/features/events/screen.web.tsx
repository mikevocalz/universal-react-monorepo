'use client';
import { useRouter } from 'solito/navigation';
import { EventsScreen as Shared } from './screen.shared';

export function EventsScreen() {
  const router = useRouter();
  return <Shared onOpenEvent={(id) => router.push(`/member/events/${id}`)} />;
}
