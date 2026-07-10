'use client';
import React from 'react';
import { useCan, useSession } from './session';
import { routes, type RouteKey, type RouteMetadata } from '../route-metadata';

export interface RouteGuardProps {
  route: RouteKey;
  /** Rendered when the gate fails (default: null → apps redirect at layout level). */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/** §9 guards: auth + permission, resolved from the metadata registry. */
export function RouteGuard({ route, fallback = null, children }: RouteGuardProps) {
  const meta: RouteMetadata = routes[route];
  const session = useSession();
  const allowed = useCan(meta.permission);
  if (meta.auth && !session.authenticated) return <>{fallback}</>;
  if (!allowed) return <>{fallback}</>;
  return <>{children}</>;
}
