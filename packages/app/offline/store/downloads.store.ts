'use client';
import { createPersistedStore } from '../../state/create-persisted-store';

export interface DownloadEntry {
  key: string;                       // `${entityType}:${entityId}`
  entityType: 'song_part' | 'document' | 'resource_item' | 'media_item' | 'score_bundle';
  entityId: string;
  title: string;
  /** local file path once complete */
  localUri?: string;
  sizeBytes?: number;
  status: 'downloading' | 'done' | 'error' | 'canceled';
  progress: number;                  // 0–1
}

interface DownloadsState {
  entries: Record<string, DownloadEntry>;
  upsert: (entry: DownloadEntry) => void;
  setProgress: (key: string, progress: number) => void;
  remove: (key: string) => void;
  purgeAll: () => void;
}

/** §11 download state is Zustand-owned (persisted; file bytes live in the
 *  app's documents dir — iOS data-protection encrypts at rest, §6 note). */
export const useDownloads = createPersistedStore<DownloadsState>('downloads', (set) => ({
  entries: {},
  upsert: (entry) => set((s) => ({ entries: { ...s.entries, [entry.key]: entry } })),
  setProgress: (key, progress) =>
    set((s) => {
      const e = s.entries[key];
      return e ? { entries: { ...s.entries, [key]: { ...e, progress } } } : s;
    }),
  remove: (key) =>
    set((s) => {
      const { [key]: _gone, ...rest } = s.entries;
      return { entries: rest };
    }),
  purgeAll: () => set({ entries: {} }),
}));
