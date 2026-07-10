'use client';
/**
 * Session context (auth domain — §3.3: navigation consumes app, never the reverse). PROMPT-6 replaces the
 * provider's value with the real Supabase-backed session; the consumer API
 * (useSession/useCan) is stable.
 */
import React, { createContext, useContext } from 'react';
import { can, type Role, type Permission } from '../permissions';

export interface Session {
  authenticated: boolean;
  role: Role;
  displayName?: string;
  voicePart?: 'soprano' | 'alto' | 'tenor' | 'bass';
}

const DEV_SESSION: Session = { authenticated: true, role: 'member', displayName: 'Member' };

const SessionContext = createContext<Session>(DEV_SESSION);

export function SessionProvider({ session, children }: { session?: Session; children: React.ReactNode }) {
  return <SessionContext.Provider value={session ?? DEV_SESSION}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  return useContext(SessionContext);
}

export function useCan(permission?: Permission): boolean {
  const s = useSession();
  if (!permission) return s.authenticated;
  return s.authenticated && can(s.role, permission);
}
