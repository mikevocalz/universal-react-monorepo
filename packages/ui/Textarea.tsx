'use client';
import { tv } from 'tailwind-variants';
import { View } from './tw';
import { Textarea as PrimitiveTextarea, Label } from './primitives';
import { Text } from './Text';

const field = tv({
  slots: {
    root: 'gap-1.5',
    label: 'text-sm font-medium text-text',
    input:
      'min-h-24 rounded-md border border-border bg-surface-raised px-3 py-2.5 text-base text-text ' +
      'transition-colors duration-fast focus:border-focus motion-reduce:transition-none',
    message: 'text-sm',
  },
  variants: {
    error: { true: { input: 'border-danger', message: 'text-danger' } },
    disabled: { true: { input: 'opacity-50' } },
  },
});

export interface TextareaProps extends React.ComponentProps<typeof PrimitiveTextarea> {
  label: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  containerClassName?: string;
}

export function Textarea({
  label, hint, error, disabled, className, containerClassName, ...inputProps
}: TextareaProps) {
  const s = field({ error: !!error, disabled });
  return (
    <View className={s.root({ className: containerClassName })}>
      <Label className={s.label()}>{label}</Label>
      <PrimitiveTextarea
        aria-label={label}
        aria-invalid={!!error}
        editable={!disabled}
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
