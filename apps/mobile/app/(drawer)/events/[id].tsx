import { useLocalSearchParams } from 'expo-router';
import { EventDetailScreen } from '@sos/app';

export default function EventDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EventDetailScreen eventId={id ?? ''} />;
}
