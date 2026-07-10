import { tv } from 'tailwind-variants';
import { View } from './tw';
import { Card } from './Card';
import { Text } from './Text';
import { Avatar } from './Avatar';
import { RoleBadge } from './Badge';

const announcementCard = tv({
  slots: {
    header: 'flex-row items-center gap-2.5',
    headerText: 'flex-1 flex-row items-center gap-2',
    pin: 'text-accent',
  },
  variants: {
    pinned: { true: { } },
  },
});

export interface AnnouncementCardProps {
  authorName: string;
  authorRole?: string;
  authorImageUri?: string;
  timestamp: string;
  title: string;
  children: string;
  pinned?: boolean;
  className?: string;
}

export function AnnouncementCard({
  authorName, authorRole, authorImageUri, timestamp, title, children, pinned, className,
}: AnnouncementCardProps) {
  const s = announcementCard({ pinned });
  return (
    <Card className={`gap-2 ${pinned ? 'border border-ember-400' : ''} ${className ?? ''}`}>
      <View className={s.header()}>
        <Avatar name={authorName} imageUri={authorImageUri} size="sm" />
        <View className={s.headerText()}>
          <Text variant="caption" className="font-medium">{authorName}</Text>
          {authorRole ? <RoleBadge role={authorRole} /> : null}
        </View>
        {pinned ? <Text variant="caption" className={s.pin()}>📌</Text> : null}
        <Text variant="caption" tone="muted">{timestamp}</Text>
      </View>
      <Text variant="heading">{title}</Text>
      <Text tone="muted" numberOfLines={3}>{children}</Text>
    </Card>
  );
}
