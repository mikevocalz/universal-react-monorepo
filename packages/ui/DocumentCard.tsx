import { tv } from 'tailwind-variants';
import { View, Pressable } from './tw';
import { Card } from './Card';
import { Text } from './Text';

const documentCard = tv({
  slots: {
    root: 'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    row: 'flex-row items-center gap-3',
    block: 'h-11 w-11 items-center justify-center rounded-md bg-surface-sunken',
    body: 'flex-1 gap-0.5',
    metaRow: 'flex-row items-center gap-1.5',
    check: 'text-ember-600',
  },
});

export interface DocumentCardProps {
  name: string;
  /** e.g. "PDF · 2.4 MB · updated May 3" */
  metadata: string;
  offline?: boolean;
  onPress?: () => void;
  className?: string;
}

export function DocumentCard({ name, metadata, offline, onPress, className }: DocumentCardProps) {
  const s = documentCard();
  return (
    <Pressable onPress={onPress} className={s.root({ className })} aria-label={name}>
      <Card elevation="flat">
        <View className={s.row()}>
          <View className={s.block()}>
            <Text>📄</Text>
          </View>
          <View className={s.body()}>
            <Text variant="heading" numberOfLines={1}>{name}</Text>
            <View className={s.metaRow()}>
              <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">{metadata}</Text>
              {offline ? (
                <>
                  <Text variant="caption" tone="muted">·</Text>
                  <Text variant="caption" className={s.check()}>✓ offline</Text>
                </>
              ) : null}
            </View>
          </View>
          <Text tone="muted">›</Text>
        </View>
      </Card>
    </Pressable>
  );
}
