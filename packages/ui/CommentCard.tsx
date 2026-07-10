import { tv, type VariantProps } from 'tailwind-variants';
import { View } from './tw';
import { Text } from './Text';
import { Avatar } from './Avatar';
import { ReactionBar, type Reaction } from './ReactionBar';

const commentCard = tv({
  slots: {
    root: 'flex-row gap-2.5',
    body: 'flex-1 gap-1',
    header: 'flex-row items-center gap-2',
  },
  variants: {
    depth: {
      0: {},
      1: { root: 'ml-10 border-l border-border pl-3' },
    },
  },
  defaultVariants: { depth: 0 },
});

export interface CommentCardProps extends VariantProps<typeof commentCard> {
  authorName: string;
  authorImageUri?: string;
  timestamp: string;
  children: string;
  reactions?: Reaction[];
  onToggleReaction?: (key: string) => void;
  className?: string;
}

export function CommentCard({
  authorName, authorImageUri, timestamp, children, reactions, onToggleReaction, depth, className,
}: CommentCardProps) {
  const s = commentCard({ depth });
  return (
    <View className={s.root({ className })}>
      <Avatar name={authorName} imageUri={authorImageUri} size="sm" />
      <View className={s.body()}>
        <View className={s.header()}>
          <Text variant="caption" className="font-medium">{authorName}</Text>
          <Text variant="caption" tone="muted">{timestamp}</Text>
        </View>
        <Text variant="caption" className="text-text">{children}</Text>
        {reactions ? <ReactionBar reactions={reactions} onToggle={onToggleReaction} /> : null}
      </View>
    </View>
  );
}
