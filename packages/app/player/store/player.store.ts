'use client';
import { create } from 'zustand';

export interface PlayerTrack {
  id: string;
  title: string;
  subtitle?: string;
  /** playable URL (signed URL / Bunny stream) */
  uri: string;
  coverUri?: string;
  durationSeconds?: number;
}

interface PlayerState {
  queue: PlayerTrack[];
  index: number;
  playing: boolean;
  /** seconds */
  position: number;
  rate: number;
  /** in-session listening bookmarks (persistence with offline, PROMPT-17) */
  bookmarks: { trackId: string; position: number }[];
  expanded: boolean;

  current: () => PlayerTrack | undefined;
  setQueue: (queue: PlayerTrack[], startIndex?: number) => void;
  setPlaying: (playing: boolean) => void;
  setPosition: (position: number) => void;
  setRate: (rate: number) => void;
  next: () => void;
  prev: () => void;
  addBookmark: () => void;
  setExpanded: (expanded: boolean) => void;
  clear: () => void;
}

export const usePlayerStore = create<PlayerState>()((set, get) => ({
  queue: [],
  index: 0,
  playing: false,
  position: 0,
  rate: 1,
  bookmarks: [],
  expanded: false,

  current: () => get().queue[get().index],
  setQueue: (queue, startIndex = 0) => set({ queue, index: startIndex, position: 0 }),
  setPlaying: (playing) => set({ playing }),
  setPosition: (position) => set({ position }),
  setRate: (rate) => set({ rate }),
  next: () => set((s) => ({ index: Math.min(s.index + 1, s.queue.length - 1), position: 0 })),
  prev: () => set((s) => ({ index: Math.max(s.index - 1, 0), position: 0 })),
  addBookmark: () =>
    set((s) => {
      const track = s.queue[s.index];
      return track
        ? { bookmarks: [...s.bookmarks, { trackId: track.id, position: s.position }] }
        : s;
    }),
  setExpanded: (expanded) => set({ expanded }),
  clear: () => set({ queue: [], index: 0, playing: false, position: 0, expanded: false }),
}));
