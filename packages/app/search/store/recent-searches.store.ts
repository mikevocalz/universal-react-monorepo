'use client';
import { createPersistedStore } from '../../state/create-persisted-store';

interface RecentSearchesState {
  queries: string[];
  record: (q: string) => void;
  clear: () => void;
}

export const useRecentSearches = createPersistedStore<RecentSearchesState>(
  'recent-searches',
  (set) => ({
    queries: [],
    record: (q) =>
      set((s) => ({ queries: [q, ...s.queries.filter((x) => x !== q)].slice(0, 8) })),
    clear: () => set({ queries: [] }),
  }),
);
