'use client';
/**
 * PLATFORM FORK — justification (§7): native counterparts of the web-only
 * semantic tags. Views/Texts with the closest accessibility semantics;
 * Details renders resolved (open) — interactive disclosure is a composed
 * component, not a primitive. Styling is applied by the css() shim callers.
 */
import React from 'react';
import { View, Text } from 'react-native';

type P = { children?: React.ReactNode };

export const FigcaptionBase = (props: P) => <Text {...props} />;
export const AddressBase = (props: P) => <View {...props} />;
export const DetailsBase = ({ open: _open, ...props }: P & { open?: boolean }) => (
  <View {...props} />
);
export const SummaryBase = (props: P) => <Text {...props} />;
export const FieldsetBase = (props: P & { disabled?: boolean }) => <View {...props} />;
export const LegendBase = (props: P) => <Text {...props} />;
export const SelectBase = (
  props: P & {
    value?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    'aria-label'?: string;
  },
) => {
  const { value, onValueChange: _cb, disabled, children: _children, ...rest } = props;
  return (
    <View
      accessibilityState={{ disabled: !!disabled }}
      role={'combobox' as never}
      {...rest}
    >
      <Text>{value}</Text>
    </View>
  );
};
