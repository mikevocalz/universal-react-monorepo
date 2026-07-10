'use client';
/**
 * Internal styling shim for primitives — the NW5/react-native-css boundary.
 * Primitives themselves are pure props→view (no state, no effects); the one
 * hook lives here because NativeWind v5 styles native components at runtime.
 * (§7 zero-hook rule: this shim is the documented styling-boundary exception.)
 */
import React from 'react';
import { useCssElement } from 'react-native-css';

export type CN = { className?: string };

export function css<P extends object>(Component: React.ComponentType<P>, displayName: string) {
  const Wrapped = (props: P & CN) =>
    useCssElement(
      Component as React.ComponentType<object>,
      props as object,
      { className: 'style' } as never,
    );
  Wrapped.displayName = `CSS(${displayName})`;
  return Wrapped as React.FC<P & CN>;
}
