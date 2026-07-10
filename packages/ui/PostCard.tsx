import { tv } from 'tailwind-variants';
import { Image } from 'expo-image';
import { View } from './tw';
import { Card } from './Card';
import { Text } from './Text';
import { Avatar } from './Avatar';
import { VoicePartBadge, type VoicePart } from './Badge';
import { ReactionBar, type Reaction } from './ReactionBar';

// §8 community brief: warm and personal — generous whitespace, quiet reactions;
// prayer requests get a soft, dignified treatment (never gamified).
const postCard = tv({
  slots: {
    header: 'flex-row items-center gap-2.5',
    headerText: 'flex-1 flex-row flex-wrap items-center gap-2',
    media: 'aspect-video overflow-hidden rounded-md',
    footer: 'flex-row items-center justify-between gap-2',
    prayerRow: 'flex-row items-center gap-2',
  },
  variants: {
    prayerRequest: { true: {} },
  },
});

export interface PostCardProps {
  authorName: string;
  authorImageUri?: string;
  voicePart?: VoicePart;
  timestamp: string;
  children: string;
  imageUri?: string;
  reactions?: Reaction[];
  onToggleReaction?: (key: string) => void;
  commentCountLabel?: string;
  prayerRequest?: boolean;
  className?: string;
}

export function PostCard({
  authorName, authorImageUri, voicePart, timestamp, children, imageUri,
  reactions, onToggleReaction, commentCountLabel, prayerRequest, className,
}: PostCardProps) {
  const s = postCard({ prayerRequest });
  return (
    <Card
      className={`gap-3 p-5 ${prayerRequest ? 'bg-surface-sunken' : ''} ${className ?? ''}`}
    >
      <View className={s.header()}>
        <Avatar name={authorName} imageUri={authorImageUri} />
        <View className={s.headerText()}>
          <Text variant="caption" className="font-medium">{authorName}</Text>
          {voicePart ? <VoicePartBadge part={voicePart} /> : null}
        </View>
        <Text variant="caption" tone="muted">{timestamp}</Text>
      </View>
      {prayerRequest ? (
        <View className={s.prayerRow()}>
          <Text>🕯</Text>
          <Text variant="label" tone="muted">Prayer request</Text>
        </View>
      ) : null}
      <Text>{children}</Text>
      {imageUri ? (
        <View className={s.media()}>
          <Image source={{ uri: imageUri }} style={{ width: '100%', height: '100%' }} alt="" />
        </View>
      ) : null}
      <View className={s.footer()}>
        {reactions ? <ReactionBar reactions={reactions} onToggle={onToggleReaction} /> : <View />}
        {commentCountLabel ? (
          <Text variant="caption" tone="muted">{commentCountLabel}</Text>
        ) : null}
      </View>
    </Card>
  );
}
