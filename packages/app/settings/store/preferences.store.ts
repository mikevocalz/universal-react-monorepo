'use client';
import { createPersistedStore } from '../../state/create-persisted-store';

/** UI preferences — client state ONLY (server state lives in Query, §4). */
interface PreferencesState {
  themePreference: 'light' | 'dark' | 'system';
  reducedMotionOverride: boolean;
  setThemePreference: (t: PreferencesState['themePreference']) => void;
  setReducedMotionOverride: (v: boolean) => void;
}

export const usePreferences = createPersistedStore<PreferencesState>('preferences', (set) => ({
  themePreference: 'system',
  reducedMotionOverride: false,
  setThemePreference: (themePreference) => set({ themePreference }),
  setReducedMotionOverride: (reducedMotionOverride) => set({ reducedMotionOverride }),
}));
