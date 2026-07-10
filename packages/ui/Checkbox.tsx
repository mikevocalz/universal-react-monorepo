'use client';
import { tv } from 'tailwind-variants';
import { haptics } from './haptics';
import { View, Text, Pressable } from './tw';

const checkbox = tv({
  slots: {
    root: 'flex-row items-center gap-2.5 self-start transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    box: 'h-5 w-5 items-center justify-center rounded-md',
    check: 'text-xs font-bold text-on-primary',
    label: 'text-base text-text',
  },
  variants: {
    checked: {
      true: { box: 'bg-primary' },
      false: { box: 'border border-border-strong bg-surface-raised' },
    },
    disabled: { true: { root: 'opacity-50' } },
  },
  defaultVariants: { checked: false, disabled: false },
});

export interface CheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

export function Checkbox({ checked, onChange, label, disabled, className }: CheckboxProps) {
  const s = checkbox({ checked, disabled });
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled}
      accessibilityState={{ checked, disabled: !!disabled }}
      onPress={disabled ? undefined : () => { haptics.selection(); onChange(!checked); }}
      className={s.root({ className })}
    >
      <View className={s.box()}>
        {checked ? <Text className={s.check()}>✓</Text> : null}
      </View>
      <Text className={s.label()}>{label}</Text>
    </Pressable>
  );
}
