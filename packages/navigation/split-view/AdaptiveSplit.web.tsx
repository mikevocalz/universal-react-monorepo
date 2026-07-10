'use client';
/**
 * PLATFORM FORK — justification (§7/§9.1): SplitView is a NATIVE tablet/foldable
 * capability (expo-router/unstable-split-view drags react-native-screens'
 * native-only modules into the web bundle). Web gets its own responsive layout
 * via CSS/§8.2 tokens, so the adapter is a pass-through there.
 */
import React from 'react';
import { useSizeClass } from './size-class';

export const SPLIT_VIEW_ENABLED = false;

type ColumnProps = { children: React.ReactNode };

function Column({ children }: ColumnProps) {
  return <>{children}</>;
}
function Inspector({ children }: ColumnProps) {
  return <>{children}</>;
}

export interface AdaptiveSplitProps {
  children: React.ReactNode;
  columns?: [
    React.ReactElement<ColumnProps, typeof Column>,
    React.ReactElement<ColumnProps, typeof Column>?,
    React.ReactElement<ColumnProps, typeof Inspector>?,
  ];
}

export function AdaptiveSplit({ children }: AdaptiveSplitProps) {
  useSizeClass(); // keep hook order identical to the native fork
  return <>{children}</>;
}

AdaptiveSplit.Column = Column;
AdaptiveSplit.Inspector = Inspector;
