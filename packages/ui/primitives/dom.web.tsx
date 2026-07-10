'use client';
/**
 * PLATFORM FORK — justification (§7): these semantic tags (figcaption, address,
 * details, summary, fieldset, legend, select) have no react-native-web role
 * mapping, so the web build emits the real elements directly. Raw DOM tags
 * accept Tailwind classes natively — no styling shim needed here.
 */
import React from 'react';

type P = { className?: string; children?: React.ReactNode };

export const FigcaptionBase = (props: P) => <figcaption {...props} />;
export const AddressBase = (props: P) => <address {...props} />;
export const DetailsBase = (props: P & { open?: boolean }) => <details {...props} />;
export const SummaryBase = (props: P) => <summary {...props} />;
export const FieldsetBase = (props: P & { disabled?: boolean }) => <fieldset {...props} />;
export const LegendBase = (props: P) => <legend {...props} />;
export const SelectBase = (
  props: P & {
    value?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    'aria-label'?: string;
  },
) => {
  const { onValueChange, ...rest } = props;
  return <select {...rest} onChange={(e) => onValueChange?.(e.target.value)} />;
};
