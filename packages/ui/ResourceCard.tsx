import { tv } from 'tailwind-variants';
import { View, Pressable } from './tw';
import { Card } from './Card';
import { Text } from './Text';

// §8: flat list row — leading type glyph, title, one quiet metadata line.
const resourceCard = tv({
  slots: {
    root: 'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    row: 'flex-row items-center gap-3',
    glyphBlock: 'h-11 w-11 items-center justify-center rounded-lg bg-surface-sunken',
    glyph: 'text-lg text-text-muted',
    info: 'flex-1 gap-0.5',
    metaRow: 'flex-row items-center gap-1.5',
    check: 'text-ember-600',
  },
});

export interface ResourceCardProps {
  /** Leading type glyph, e.g. "♪" or "📄" */
  glyph: string;
  title: string;
  /** Single-line quiet metadata, e.g. "Alto part · 3:42" */
  metadata: string;
  downloaded?: boolean;
  onPress?: () => void;
  className?: string;
}

export function ResourceCard({
  glyph: glyphChar, title, metadata, downloaded, onPress, className,
}: ResourceCardProps) {
  const { root, row, glyphBlock, glyph, info, metaRow, check } = resourceCard();
  return (
    <Pressable onPress={onPress} className={root({ className })} aria-label={title}>
      <Card elevation="flat" className={row()}>
        <View className={glyphBlock()}>
          <Text className={glyph()}>{glyphChar}</Text>
        </View>
        <View className={info()}>
          <Text className="font-medium" numberOfLines={1}>{title}</Text>
          <View className={metaRow()}>
            <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">
              {metadata}
            </Text>
            {downloaded ? (
              <>
                <Text variant="caption" tone="muted">·</Text>
                <Text variant="caption" className={check()}>✓ downloaded</Text>
              </>
            ) : null}
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
