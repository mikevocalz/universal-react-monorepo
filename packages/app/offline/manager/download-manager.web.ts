'use client';
/** Web fork — the browser owns downloads (anchor + fresh signed URL);
 *  offline caching on web arrives with a service worker (deferred). */
import { useDownloads, type DownloadEntry } from '../store/downloads.store';

export async function startDownload(
  entry: Omit<DownloadEntry, 'status' | 'progress' | 'localUri'>,
  freshSignedUrl: () => Promise<string>,
): Promise<void> {
  const url = await freshSignedUrl(); // §6 re-validation
  const a = document.createElement('a');
  a.href = url;
  a.download = entry.title;
  a.click();
  useDownloads.getState().upsert({ ...entry, status: 'done', progress: 1 });
}

export function cancelDownload(): void { /* browser-owned */ }
export function removeDownload(key: string): void {
  useDownloads.getState().remove(key);
}
export function purgeAllDownloads(): void {
  useDownloads.getState().purgeAll();
}
export function storageUsageBytes(): number {
  return 0;
}
