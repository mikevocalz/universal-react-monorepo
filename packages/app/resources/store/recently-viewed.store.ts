'use client';
import { createPersistedStore } from '../../state/create-persisted-store';

export interface RecentlyViewedEntry {
  type: 'song' | 'document' | 'folder' | 'media_item';
  id: string;
  title: string;
  viewedAt: number;
}

interface RecentlyViewedState {
  entries: RecentlyViewedEntry[];
  record: (entry: Omit<RecentlyViewedEntry, 'viewedAt'>) => void;
}

const MAX = 12;

/** Device-local recently-viewed rail (client state — server knows via access
 *  logs where licensing demands it; this is pure convenience UX). */
export const useRecentlyViewed = createPersistedStore<RecentlyViewedState>(
  'recently-viewed',
  (set) => ({
    entries: [],
    record: (entry) =>
      set((s) => ({
        entries: [
          { ...entry, viewedAt: Date.now() },
          ...s.entries.filter((e) => !(e.type === entry.type && e.id === entry.id)),
        ].slice(0, MAX),
      })),
  }),
);
