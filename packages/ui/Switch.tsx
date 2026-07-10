'use client';
import { tv } from 'tailwind-variants';
import { haptics } from './haptics';
import { Switch as RNSwitch } from 'react-native';
// ONE allowed non-className styling exception: RN Switch has no className
// styling surface, so trackColor/thumbColor come straight from @sos/theme
// tokens (RN Switch cannot consume light-dark() CSS variables either).
import { palette, semantic } from '@sos/theme';
import { View } from './tw';
import { Text } from './Text';

const switchRow = tv({
  slots: { root: 'flex-row items-center gap-3 self-start' },
  variants: { disabled: { true: { root: 'opacity-50' } } },
});

export interface SwitchProps {
  value: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

export function Switch({ value, onChange, label, disabled, className }: SwitchProps) {
  const s = switchRow({ disabled });
  return (
    <View className={s.root({ className })}>
      <Text>{label}</Text>
      <RNSwitch
        value={value}
        onValueChange={disabled ? undefined : (v: boolean) => { haptics.selection(); onChange(v); }}
        disabled={disabled}
        aria-label={label}
        accessibilityState={{ checked: value, disabled: !!disabled }}
        // Token colors, not raw hex — see the exception note above.
        trackColor={{ false: palette.ink[300], true: semantic.primary.light }}
        thumbColor={palette.white}
      />
    </View>
  );
}
