import { tv, type VariantProps } from 'tailwind-variants';
import { Image } from 'expo-image';
import { View, Text } from './tw';
import type { VoicePart } from './Badge';

// packages/ui uses expo-image internally (storybook-safe universal);
// screen-level CONTENT images use solito/image per project convention.
const avatar = tv({
  slots: {
    root: 'items-center justify-center overflow-hidden rounded-full bg-burgundy-200',
    initials: 'font-semibold text-burgundy-800',
  },
  variants: {
    size: {
      sm: { root: 'h-8 w-8', initials: 'text-xs' },
      md: { root: 'h-11 w-11', initials: 'text-sm' },
      lg: { root: 'h-16 w-16', initials: 'text-xl' },
      xl: { root: 'h-24 w-24', initials: 'text-3xl' },
    },
  },
  defaultVariants: { size: 'md' },
});

export interface AvatarProps extends VariantProps<typeof avatar> {
  name: string;
  imageUri?: string;
  className?: string;
}

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

export function Avatar({ name, imageUri, size, className }: AvatarProps) {
  const { root, initials } = avatar({ size });
  return (
    <View className={root({ className })} aria-label={name}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={{ width: '100%', height: '100%' }} alt={name} />
      ) : (
        <Text className={initials()}>{initialsOf(name)}</Text>
      )}
    </View>
  );
}

const RING: Record<VoicePart, string> = {
  soprano: 'border-ember-400',
  alto: 'border-ember-600',
  tenor: 'border-burgundy-400',
  bass: 'border-burgundy-700',
};

export interface MemberAvatarProps extends AvatarProps {
  voicePart?: VoicePart;
}

// §8: member identity carries the voice part — shown as a colored ring.
export function MemberAvatar({ voicePart, className, ...props }: MemberAvatarProps) {
  return (
    <View className={voicePart ? `rounded-full border-2 p-0.5 ${RING[voicePart]}` : undefined}>
      <Avatar {...props} className={className} />
    </View>
  );
}
