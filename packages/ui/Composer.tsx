'use client';
import { tv } from 'tailwind-variants';
import { View, TextInput } from './tw';
import { Button } from './Button';

const composer = tv({
  slots: {
    root: 'gap-3 rounded-card border border-border bg-surface-raised p-3',
    input: 'min-h-16 text-base text-text',
    footer: 'flex-row items-center justify-between',
  },
});

export interface ComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  submitting?: boolean;
  attachAction?: React.ReactNode;
  className?: string;
}

export function Composer({
  value, onChangeText, onSubmit, placeholder = 'Share with the choir…',
  submitting, attachAction, className,
}: ComposerProps) {
  const s = composer();
  return (
    <View className={s.root({ className })}>
      <TextInput
        multiline
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        aria-label="Write a post"
        className={s.input()}
      />
      <View className={s.footer()}>
        {attachAction ?? <View />}
        <Button
          title="Share"
          size="sm"
          onPress={onSubmit}
          disabled={!value.trim() || submitting}
          loading={submitting}
        />
      </View>
    </View>
  );
}
