import { tv } from 'tailwind-variants';
import { View, Text, Pressable, ScrollView } from './tw';
import { Avatar } from './Avatar';
import { VoicePartBadge, RoleBadge, Badge, type VoicePart } from './Badge';

// §9 drawer content — presentational only: navigation state and handlers come
// in through props (the nav shell owns routing).
const drawer = tv({
  slots: {
    root: 'flex-1 bg-surface',
    userCard: 'flex-row items-center gap-3 border-b border-border p-4',
    userMeta: 'flex-1 gap-1',
    userName: 'text-base font-semibold text-text',
    userBadges: 'flex-row flex-wrap gap-1.5',
    group: 'py-2',
    groupTitle: 'px-4 pb-1 pt-3 text-xs font-medium uppercase tracking-wide text-text-muted',
    item: 'mx-2 flex-row items-center gap-3 rounded-md px-3 py-2.5 transition-colors duration-fast active:bg-surface-sunken motion-reduce:transition-none',
    itemLabel: 'flex-1 text-base',
  },
  variants: {
    active: {
      true: { item: 'bg-surface-sunken', itemLabel: 'font-medium text-primary' },
      false: { itemLabel: 'text-text' },
    },
  },
  defaultVariants: { active: false },
});

export interface DrawerItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  badge?: string;
  onPress?: () => void;
}

export interface DrawerGroup {
  title?: string;
  items: DrawerItem[];
}

export interface DrawerContentProps {
  name: string;
  avatarUri?: string;
  voicePart?: VoicePart;
  role?: string;
  groups: DrawerGroup[];
  className?: string;
}

export function DrawerContent({
  name, avatarUri, voicePart, role, groups, className,
}: DrawerContentProps) {
  const s = drawer();
  return (
    <ScrollView className={s.root({ className })}>
      <View className={s.userCard()}>
        <Avatar name={name} imageUri={avatarUri} size="lg" />
        <View className={s.userMeta()}>
          <Text className={s.userName()}>{name}</Text>
          <View className={s.userBadges()}>
            {voicePart ? <VoicePartBadge part={voicePart} /> : null}
            {role ? <RoleBadge role={role} /> : null}
          </View>
        </View>
      </View>
      {groups.map((group, i) => (
        <View key={group.title ?? i} className={s.group()}>
          {group.title ? <Text className={s.groupTitle()}>{group.title}</Text> : null}
          {group.items.map((item) => {
            const active = !!item.active;
            return (
              <Pressable
                key={item.key}
                role="button"
                aria-label={item.label}
                aria-selected={active}
                onPress={item.onPress}
                className={s.item({ active })}
              >
                {item.icon}
                <Text className={s.itemLabel({ active })}>{item.label}</Text>
                {item.badge ? <Badge tone="accent" label={item.badge} /> : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}
