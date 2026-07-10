import { View } from './tw';
import { Text } from './Text';
import { Avatar } from './Avatar';
import { VoicePartBadge, RoleBadge, type VoicePart } from './Badge';

export interface ProfileHeaderProps {
  name: string;
  imageUri?: string;
  voicePart?: VoicePart;
  role?: string;
  stats?: { label: string; value: string }[];
  bio?: string;
  className?: string;
}

export function ProfileHeader({
  name, imageUri, voicePart, role, stats, bio, className,
}: ProfileHeaderProps) {
  return (
    <View className={`items-center gap-3 p-6 ${className ?? ''}`}>
      <Avatar name={name} imageUri={imageUri} size="xl" />
      <Text variant="display" className="text-display-sm">{name}</Text>
      <View className="flex-row gap-2">
        {voicePart ? <VoicePartBadge part={voicePart} /> : null}
        {role ? <RoleBadge role={role} /> : null}
      </View>
      {stats?.length ? (
        <View className="flex-row gap-6 pt-2">
          {stats.map((s) => (
            <View key={s.label} className="items-center gap-0.5">
              <Text variant="heading">{s.value}</Text>
              <Text variant="caption" tone="muted">{s.label}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {bio ? (
        <Text tone="muted" className="max-w-content-form text-center">{bio}</Text>
      ) : null}
    </View>
  );
}
