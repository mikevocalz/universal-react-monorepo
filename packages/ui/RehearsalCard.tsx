import { tv } from 'tailwind-variants';
import { View, Pressable } from './tw';
import { Card } from './Card';
import { Text } from './Text';
import { Badge } from './Badge';

const rehearsalCard = tv({
  slots: {
    root: 'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    header: 'flex-row items-center justify-between gap-2',
    meta: 'flex-row items-center gap-1.5',
  },
});

export interface RehearsalCardProps {
  title: string;
  dateLabel: string;
  timeLabel: string;
  venue?: string;
  dressCode?: string;
  attendanceLabel?: string;
  onPress?: () => void;
  className?: string;
}

export function RehearsalCard({
  title, dateLabel, timeLabel, venue, dressCode, attendanceLabel, onPress, className,
}: RehearsalCardProps) {
  const s = rehearsalCard();
  return (
    <Pressable onPress={onPress} className={s.root({ className })} aria-label={title}>
      <Card className="gap-2">
        <View className={s.header()}>
          <Text variant="heading" numberOfLines={1} className="shrink">{title}</Text>
          {dressCode ? <Badge tone="primary" label={dressCode} /> : null}
        </View>
        <View className={s.meta()}>
          <Text variant="caption" tone="muted">{dateLabel}</Text>
          <Text variant="caption" tone="muted">·</Text>
          <Text variant="caption" tone="muted">{timeLabel}</Text>
          {venue ? (
            <>
              <Text variant="caption" tone="muted">·</Text>
              <Text variant="caption" tone="muted" numberOfLines={1} className="shrink">{venue}</Text>
            </>
          ) : null}
        </View>
        {attendanceLabel ? (
          <Text variant="caption" className="text-ember-700">{attendanceLabel}</Text>
        ) : null}
      </Card>
    </Pressable>
  );
}
