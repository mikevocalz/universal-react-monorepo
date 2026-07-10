'use client';
import { tv } from 'tailwind-variants';
import { View } from './tw';
import { Input, Label } from './primitives';
import { Text } from './Text';

const field = tv({
  slots: {
    root: 'gap-1.5',
    label: 'text-sm font-medium text-text',
    input:
      'rounded-md border border-border bg-surface-raised px-3 py-2.5 text-base text-text ' +
      'transition-colors duration-fast focus:border-focus motion-reduce:transition-none',
    message: 'text-sm',
  },
  variants: {
    error: { true: { input: 'border-danger', message: 'text-danger' } },
    disabled: { true: { input: 'opacity-50' } },
  },
});

export interface TextFieldProps extends React.ComponentProps<typeof Input> {
  label: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  containerClassName?: string;
}

export function TextField({
  label, hint, error, disabled, className, containerClassName, ...inputProps
}: TextFieldProps) {
  const s = field({ error: !!error, disabled });
  return (
    <View className={s.root({ className: containerClassName })}>
      <Label className={s.label()}>{label}</Label>
      <Input
        aria-label={label}
        aria-invalid={!!error}
        editable={!disabled}
        placeholderTextColor={undefined}
        className={s.input({ className })}
        {...inputProps}
      />
      {error ? (
        <Text className={s.message()}>{error}</Text>
      ) : hint ? (
        <Text tone="muted" variant="caption">{hint}</Text>
      ) : null}
    </View>
  );
}
