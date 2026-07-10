'use client';
import { tv } from 'tailwind-variants';
import { View, Text, Pressable } from './tw';

// §8: quiet inline reactions — chips stay muted until the member has reacted.
const chip = tv({
  slots: {
    root: 'flex-row items-center gap-1 rounded-full border px-2 py-0.5',
    glyph: 'text-sm',
    count: 'text-xs text-text-muted',
  },
  variants: {
    reacted: {
      true: { root: 'border-ember-400 bg-ember-100' },
      false: { root: 'border-transparent bg-surface-sunken' },
    },
  },
  defaultVariants: { reacted: false },
});

export interface Reaction {
  key: string;
  glyph: string;
  count: number;
  reacted?: boolean;
}

export interface ReactionBarProps {
  reactions: Reaction[];
  onToggle?: (key: string) => void;
  className?: string;
}

export function ReactionBar({ reactions, onToggle, className }: ReactionBarProps) {
  return (
    <View className={`flex-row flex-wrap items-center gap-1.5 ${className ?? ''}`}>
      {reactions.map(({ key, glyph, count, reacted }) => {
        const s = chip({ reacted: !!reacted });
        return (
          <Pressable
            key={key}
            role="button"
            aria-label={`${key}, ${count}${reacted ? ', reacted' : ''}`}
            onPress={onToggle ? () => onToggle(key) : undefined}
            className={s.root()}
          >
            <Text className={s.glyph()}>{glyph}</Text>
            <Text className={s.count()}>{count}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
