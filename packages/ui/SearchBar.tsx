'use client';
import { tv } from 'tailwind-variants';
import { View, Text, Pressable } from './tw';
import { Input } from './primitives';

const searchBar = tv({
  slots: {
    root:
      'flex-row items-center gap-2 rounded-full border border-border bg-surface-raised px-4 py-2.5 ' +
      'transition-colors duration-fast motion-reduce:transition-none',
    glyph: 'text-base text-text-muted',
    input: 'flex-1 p-0 text-base text-text',
    clear:
      'h-6 w-6 items-center justify-center rounded-full transition-opacity duration-fast ' +
      'active:opacity-80 motion-reduce:transition-none',
    clearGlyph: 'text-sm text-text-muted',
  },
});

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  'aria-label'?: string;
  className?: string;
}

export function SearchBar({
  value, onChangeText, placeholder, onSubmit, className,
  'aria-label': ariaLabel = 'Search',
}: SearchBarProps) {
  const s = searchBar();
  return (
    <View className={s.root({ className })}>
      <Text aria-hidden className={s.glyph()}>🔍</Text>
      <Input
        role="searchbox"
        aria-label={ariaLabel}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        className={s.input()}
      />
      {value ? (
        <Pressable
          role="button"
          aria-label="Clear search"
          onPress={() => onChangeText('')}
          className={s.clear()}
        >
          <Text className={s.clearGlyph()}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
