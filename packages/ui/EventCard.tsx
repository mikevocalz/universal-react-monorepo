import { tv } from 'tailwind-variants';
import { View, Pressable } from './tw';
import { Card } from './Card';
import { Text } from './Text';
import { Badge } from './Badge';

// §8 events brief: date as typographic art — large day numeral, small month.
const eventCard = tv({
  slots: {
    root: 'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    row: 'flex-row gap-4 items-center',
    date: 'w-16 items-center justify-center rounded-md bg-surface-sunken py-2',
    day: 'font-display text-display-sm text-primary',
    month: 'text-xs font-medium uppercase tracking-wide text-text-muted',
    body: 'flex-1 gap-0.5',
  },
});

export interface EventCardProps {
  title: string;
  /** Large day numeral, e.g. "14" */
  day: string;
  /** Small month label, e.g. "JUL" */
  month: string;
  venue?: string;
  timeLabel?: string;
  rsvpLabel?: string;
  onPress?: () => void;
  className?: string;
}

export function EventCard({
  title, day, month, venue, timeLabel, rsvpLabel, onPress, className,
}: EventCardProps) {
  const s = eventCard();
  return (
    <Pressable onPress={onPress} className={s.root({ className })} aria-label={title}>
      <Card>
        <View className={s.row()}>
          <View className={s.date()}>
            <Text className={s.day()}>{day}</Text>
            <Text className={s.month()}>{month}</Text>
          </View>
          <View className={s.body()}>
            <Text variant="heading" numberOfLines={1}>{title}</Text>
            {venue ? <Text variant="caption" tone="muted" numberOfLines={1}>{venue}</Text> : null}
            {timeLabel ? <Text variant="caption" tone="muted">{timeLabel}</Text> : null}
          </View>
          {rsvpLabel ? <Badge tone="accent" label={rsvpLabel} /> : null}
        </View>
      </Card>
    </Pressable>
  );
}
