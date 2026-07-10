'use client';
import { createPersistedStore } from '../../state/create-persisted-store';

export const NOTIFICATION_KINDS = [
  'event_reminder', 'new_resource', 'announcement', 'mention', 'comment_reply',
  'birthday', 'director_message', 'download_complete',
] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

interface PrefsState {
  enabled: Record<NotificationKind, boolean>;
  toggle: (kind: NotificationKind) => void;
}

/** §11: fully user-configurable; the edge function checks the synced table
 *  before every send — toggles genuinely gate delivery. */
export const useNotificationPrefs = createPersistedStore<PrefsState>('notification-prefs', (set) => ({
  enabled: Object.fromEntries(NOTIFICATION_KINDS.map((k) => [k, true])) as Record<NotificationKind, boolean>,
  toggle: (kind) => set((s) => ({ enabled: { ...s.enabled, [kind]: !s.enabled[kind] } })),
}));
