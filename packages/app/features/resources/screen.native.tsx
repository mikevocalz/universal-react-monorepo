'use client';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'solito/navigation';
import { ResourcesScreen as Shared } from './screen.shared';

export function ResourcesScreen() {
  const router = useRouter();
  return (
    <Shared
      onOpenSong={(id) => router.push(`/songs/${id}`)}
      onOpenDocuments={() => router.push('/documents')}
      onOpenFile={(url) => void WebBrowser.openBrowserAsync(url)}
    />
  );
}
