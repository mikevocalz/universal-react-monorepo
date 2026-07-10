'use client';
import { tv, type VariantProps } from 'tailwind-variants';
import { ActivityIndicator } from 'react-native';
import { Button as PrimitiveButton } from './primitives';
import { Text } from './tw';
import { haptics } from './haptics';

// Press feedback: §8 ladder rung 1 — simple active-state opacity/scale via
// NW5 transitions; respects reduced motion (motion-reduce kills transitions).
const button = tv({
  slots: {
    root: 'flex-row items-center justify-center gap-2 self-start rounded-full transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    label: 'font-medium',
  },
  variants: {
    variant: {
      primary: { root: 'bg-primary active:bg-primary-pressed', label: 'text-on-primary' },
      accent: { root: 'bg-accent active:bg-accent-pressed', label: 'text-on-accent' },
      outline: { root: 'border border-border-strong bg-transparent', label: 'text-text' },
      ghost: { root: 'bg-transparent', label: 'text-primary' },
      danger: { root: 'bg-danger', label: 'text-on-danger' },
    },
    size: {
      sm: { root: 'px-4 py-2', label: 'text-sm' },
      md: { root: 'px-5 py-2.5', label: 'text-sm' },
      lg: { root: 'px-6 py-3.5', label: 'text-base' },
    },
    disabled: { true: { root: 'opacity-50' } },
    fullWidth: { true: { root: 'w-full self-auto' } },
  },
  defaultVariants: { variant: 'primary', size: 'md', disabled: false },
});

export interface ButtonProps extends VariantProps<typeof button> {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  className?: string;
  'aria-label'?: string;
}

export function Button({
  title, onPress, variant, size, disabled, fullWidth, loading, className, ...a11y
}: ButtonProps) {
  const { root, label } = button({ variant, size, disabled: disabled || loading, fullWidth });
  return (
    <PrimitiveButton
      onPress={disabled || loading ? undefined : () => { haptics.tap(); onPress?.(); }}
      aria-disabled={disabled || loading}
      className={root({ className })}
      {...a11y}
    >
      {loading ? <ActivityIndicator size="small" /> : null}
      <Text className={label()}>{title}</Text>
    </PrimitiveButton>
  );
}
