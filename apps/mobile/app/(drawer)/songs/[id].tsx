import { useLocalSearchParams } from 'expo-router';
import { SongScreen } from '@sos/app';

export default function SongRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SongScreen songId={id ?? ''} />;
}
