'use client';
import { tv, type VariantProps } from 'tailwind-variants';
import { haptics } from './haptics';
import { Button as PrimitiveButton } from './primitives';

// Press feedback: §8 ladder rung 1 — active-state opacity via NW5 transitions;
// motion-reduce kills transitions.
const iconButton = tv({
  base: 'items-center justify-center self-start rounded-full transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
  variants: {
    variant: {
      primary: 'bg-primary active:bg-primary-pressed',
      ghost: 'bg-transparent',
      outline: 'border border-border-strong bg-transparent',
    },
    size: {
      sm: 'h-8 w-8',
      md: 'h-10 w-10',
      lg: 'h-12 w-12',
    },
    disabled: { true: 'opacity-50' },
  },
  defaultVariants: { variant: 'primary', size: 'md', disabled: false },
});

export interface IconButtonProps extends VariantProps<typeof iconButton> {
  icon: React.ReactNode;
  'aria-label': string;
  onPress?: () => void;
  className?: string;
}

export function IconButton({
  icon, onPress, variant, size, disabled, className, ...a11y
}: IconButtonProps) {
  return (
    <PrimitiveButton
      onPress={disabled ? undefined : () => { haptics.tap(); onPress?.(); }}
      aria-disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      className={iconButton({ variant, size, disabled, className })}
      {...a11y}
    >
      {icon}
    </PrimitiveButton>
  );
}
