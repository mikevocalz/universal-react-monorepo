import { tv } from 'tailwind-variants';
import { View, Pressable } from './tw';
import { Text } from './Text';
import { Avatar } from './Avatar';
import { VoicePartBadge, type VoicePart } from './Badge';

const memberCard = tv({
  slots: {
    root: 'flex-row items-center gap-3 rounded-card bg-surface-raised p-3 ' +
      'transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none',
    body: 'flex-1 gap-0.5',
    nameRow: 'flex-row items-center gap-2',
  },
});

export interface MemberCardProps {
  name: string;
  imageUri?: string;
  voicePart?: VoicePart;
  role?: string;
  privacyNote?: string;
  onPress?: () => void;
  className?: string;
}

export function MemberCard({
  name, imageUri, voicePart, role, privacyNote, onPress, className,
}: MemberCardProps) {
  const s = memberCard();
  return (
    <Pressable onPress={onPress} className={s.root({ className })} aria-label={name}>
      <Avatar name={name} imageUri={imageUri} />
      <View className={s.body()}>
        <View className={s.nameRow()}>
          <Text className="font-medium">{name}</Text>
          {voicePart ? <VoicePartBadge part={voicePart} /> : null}
        </View>
        {role ? <Text variant="caption" tone="muted">{role}</Text> : null}
        {privacyNote ? <Text variant="caption" tone="muted">{privacyNote}</Text> : null}
      </View>
      <Text tone="muted">›</Text>
    </Pressable>
  );
}
