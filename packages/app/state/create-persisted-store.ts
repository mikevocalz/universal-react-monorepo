/**
 * §4 Zustand conventions:
 *  - store-per-concern, living in its OWNING domain (player → media domain, etc.)
 *  - NEVER server state (anything fetchable belongs in TanStack Query)
 *  - persistence via this helper only (MMKV native / localStorage web)
 */
import { create, type StateCreator } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { stateStorage } from './storage';

export function createPersistedStore<T>(name: string, initializer: StateCreator<T>) {
  return create<T>()(
    persist(initializer, {
      name: `sos:${name}`,
      storage: createJSONStorage(() => stateStorage),
    }),
  );
}
