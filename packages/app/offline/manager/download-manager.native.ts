'use client';
/** §11 offline manager — progress/cancel/remove/retry over expo-file-system.
 *  EVERY download starts with a fresh signed URL (§6: the signing request IS
 *  the membership re-validation; a revoked member can't mint the URL). */
import { File, Directory, Paths } from 'expo-file-system';
import { useDownloads, type DownloadEntry } from '../store/downloads.store';

const dir = () => {
  const d = new Directory(Paths.document, 'sos-offline');
  if (!d.exists) d.create({ intermediates: true });
  return d;
};

const active = new Map<string, { cancel: () => void }>();

export async function startDownload(
  entry: Omit<DownloadEntry, 'status' | 'progress' | 'localUri'>,
  freshSignedUrl: () => Promise<string>,
): Promise<void> {
  const store = useDownloads.getState();
  store.upsert({ ...entry, status: 'downloading', progress: 0 });
  try {
    const url = await freshSignedUrl(); // §6 re-validation
    const task = File.createDownloadTask(url, dir(), {
      onProgress: ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
        if (totalBytesExpectedToWrite > 0) {
          useDownloads.getState().setProgress(entry.key, totalBytesWritten / totalBytesExpectedToWrite);
        }
      },
    } as never);
    active.set(entry.key, { cancel: () => void task.cancelAsync?.() });
    const file = await task.downloadAsync();
    active.delete(entry.key);
    useDownloads.getState().upsert({
      ...entry, status: 'done', progress: 1,
      localUri: (file as { uri?: string }).uri, sizeBytes: (file as { size?: number }).size,
    });
  } catch (e) {
    active.delete(entry.key);
    const canceled = e instanceof Error && /cancel/i.test(e.message);
    useDownloads.getState().upsert({
      ...entry, status: canceled ? 'canceled' : 'error', progress: 0,
    });
  }
}

export function cancelDownload(key: string): void {
  active.get(key)?.cancel();
}

export function removeDownload(key: string): void {
  const entry = useDownloads.getState().entries[key];
  if (entry?.localUri) {
    try { new File(entry.localUri).delete(); } catch { /* already gone */ }
  }
  useDownloads.getState().remove(key);
}

/** §6/§11.1: purge EVERYTHING on membership/assignment revocation. */
export function purgeAllDownloads(): void {
  try { dir().delete(); } catch { /* nothing cached */ }
  useDownloads.getState().purgeAll();
}

export function storageUsageBytes(): number {
  return Object.values(useDownloads.getState().entries)
    .reduce((sum, e) => sum + (e.sizeBytes ?? 0), 0);
}
