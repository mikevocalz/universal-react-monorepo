'use client';
/**
 * §4.1 island pattern: renders a Server Function's streamed payload inside
 * Suspense, feature-flagged per surface with a client-rendered fallback —
 * server-rendered content is NOT OTA-updatable, so every RSC surface must
 * tolerate the flag being off.
 */
import { Suspense, useMemo, type ReactNode } from 'react';

type AwaitedNode = Exclude<ReactNode, Promise<unknown>>;

declare const process: { env: Record<string, string | undefined> };

export const SERVER_FUNCTIONS_ENABLED =
  process.env.EXPO_PUBLIC_SERVER_FUNCTIONS === '1';

export interface ServerIslandProps {
  /** The 'use server' function to stream. */
  serverFn: () => Promise<AwaitedNode>;
  /** Client-rendered equivalent when the flag is off (or streaming fails). */
  clientFallback: ReactNode;
  /** Suspense placeholder while streaming. */
  loading?: ReactNode;
}

export function ServerIsland({ serverFn, clientFallback, loading = null }: ServerIslandProps) {
  const payload = useMemo(
    () => (SERVER_FUNCTIONS_ENABLED ? serverFn() : null),
    [serverFn],
  );
  if (!payload) return <>{clientFallback}</>;
  return <Suspense fallback={loading}>{payload}</Suspense>;
}
