'use client';
import * as WebBrowser from 'expo-web-browser';
import { SongDetailScreen as Shared } from './screen.shared';

export function SongDetailScreen({ songId }: { songId: string }) {
  // iOS in-app browser renders PDFs with built-in search/share.
  return <Shared songId={songId} onOpenPdf={(url) => void WebBrowser.openBrowserAsync(url)} />;
}
