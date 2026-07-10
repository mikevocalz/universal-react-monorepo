'use client';
/**
 * §9.1 — THE ONLY import site of expo-router/unstable-split-view in the repo.
 * The API is experimental; an upstream change is a one-file fix here.
 *
 * Hard constraints encoded:
 *  - exactly ONE SplitView per navigation hierarchy, at the root layout level
 *  - children limited to AdaptiveSplit.Column / AdaptiveSplit.Inspector
 *  - requires react-native-screens ≥ 4.24 (workspace pins 4.25.x)
 *
 * Feature-flagged: EXPO_PUBLIC_SPLIT_VIEW=1. Flag off (default) → children
 * render untouched, so phone behavior is byte-identical (§9.1 acceptance).
 */
import React from 'react';
import { useSizeClass } from './size-class';

declare const process: { env: Record<string, string | undefined> };

export const SPLIT_VIEW_ENABLED = process.env.EXPO_PUBLIC_SPLIT_VIEW === '1';

type ColumnProps = { children: React.ReactNode };

function Column({ children }: ColumnProps) {
  return <>{children}</>;
}
function Inspector({ children }: ColumnProps) {
  return <>{children}</>;
}

export interface AdaptiveSplitProps {
  /** Compact-width (and flag-off) content — the normal stack/tabs tree. */
  children: React.ReactNode;
  /** Regular-width columns; rendered only when the flag is on. */
  columns?: [
    React.ReactElement<ColumnProps, typeof Column>,
    React.ReactElement<ColumnProps, typeof Column>?,
    React.ReactElement<ColumnProps, typeof Inspector>?,
  ];
}

export function AdaptiveSplit({ children, columns }: AdaptiveSplitProps) {
  const sizeClass = useSizeClass();

  if (!SPLIT_VIEW_ENABLED || sizeClass === 'compact' || !columns) {
    // Flag off / compact: split code path not mounted at all.
    return <>{children}</>;
  }

  // Lazy-required so the unstable module never loads unless the flag is on.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { SplitView } = require('expo-router/unstable-split-view') as {
    SplitView: React.ComponentType<{ children: React.ReactNode }> & {
      Column: React.ComponentType<{ children: React.ReactNode }>;
      Inspector: React.ComponentType<{ children: React.ReactNode }>;
    };
  };

  const [primary, secondary, inspector] = columns;
  return (
    <SplitView>
      <SplitView.Column>{primary.props.children}</SplitView.Column>
      {secondary ? <SplitView.Column>{secondary.props.children}</SplitView.Column> : null}
      {inspector ? <SplitView.Inspector>{inspector.props.children}</SplitView.Inspector> : null}
    </SplitView>
  );
}

AdaptiveSplit.Column = Column;
AdaptiveSplit.Inspector = Inspector;
