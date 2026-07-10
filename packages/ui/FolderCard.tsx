import { tv, type VariantProps } from 'tailwind-variants';
import { View, Pressable } from './tw';
import { Card } from './Card';
import { Text } from './Text';

const folderCard = tv({
  slots: {
    root: 'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    row: 'flex-row items-center gap-3',
    block: 'h-11 w-11 items-center justify-center rounded-md',
    glyph: 'text-xl',
    body: 'flex-1 gap-0.5',
  },
  variants: {
    tint: {
      burgundy: { block: 'bg-burgundy-100', glyph: 'text-burgundy-700' },
      ember: { block: 'bg-ember-100', glyph: 'text-ember-700' },
      neutral: { block: 'bg-surface-sunken', glyph: 'text-text-muted' },
    },
  },
  defaultVariants: { tint: 'burgundy' },
});

export interface FolderCardProps extends VariantProps<typeof folderCard> {
  name: string;
  itemCountLabel: string;
  onPress?: () => void;
  className?: string;
}

export function FolderCard({ name, itemCountLabel, tint, onPress, className }: FolderCardProps) {
  const s = folderCard({ tint });
  return (
    <Pressable onPress={onPress} className={s.root({ className })} aria-label={name}>
      <Card elevation="flat">
        <View className={s.row()}>
          <View className={s.block()}>
            <Text className={s.glyph()}>📁</Text>
          </View>
          <View className={s.body()}>
            <Text variant="heading" numberOfLines={1}>{name}</Text>
            <Text variant="caption" tone="muted">{itemCountLabel}</Text>
          </View>
          <Text tone="muted">›</Text>
        </View>
      </Card>
    </Pressable>
  );
}
