import { useLocalSearchParams } from 'expo-router';
import { SongDetailScreen } from '@sos/app';

export default function SongRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SongDetailScreen songId={id ?? ''} />;
}
