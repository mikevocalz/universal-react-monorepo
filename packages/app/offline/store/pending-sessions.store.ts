'use client';
import { createPersistedStore } from '../../state/create-persisted-store';

export interface PendingSession {
  /** client-generated id = idempotency key for the upsert */
  id: string;
  scoreVersionId: string;
  part: string;
  tempoPercent: number;
  startedAt: string;
  endedAt?: string;
}

interface PendingSessionsState {
  sessions: PendingSession[];
  enqueue: (s: PendingSession) => void;
  drain: (ids: string[]) => void;
}

/** §11.1 P2: sessions recorded offline sync on reconnect via idempotent
 *  upsert (client id = conflict key). */
export const usePendingSessions = createPersistedStore<PendingSessionsState>(
  'pending-sessions',
  (set) => ({
    sessions: [],
    enqueue: (s) => set((st) => ({ sessions: [...st.sessions, s] })),
    drain: (ids) => set((st) => ({ sessions: st.sessions.filter((s) => !ids.includes(s.id)) })),
  }),
);

export async function flushPendingSessions(
  upsert: (sessions: PendingSession[]) => Promise<void>,
): Promise<void> {
  const { sessions, drain } = usePendingSessions.getState();
  if (!sessions.length) return;
  await upsert(sessions);           // idempotent server-side (id conflict key)
  drain(sessions.map((s) => s.id));
}
