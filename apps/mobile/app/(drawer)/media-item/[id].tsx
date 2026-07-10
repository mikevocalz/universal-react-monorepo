import { useLocalSearchParams } from 'expo-router';
import { VideoScreen } from '@sos/app';

export default function MediaItemRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VideoScreen mediaId={id ?? ''} />;
}
