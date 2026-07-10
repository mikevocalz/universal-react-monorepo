import { tv } from 'tailwind-variants';
import { View } from './tw';
import { Text } from './Text';

const emptyState = tv({
  slots: {
    root: 'items-center justify-center gap-2 p-8',
    icon: 'mb-1 items-center justify-center',
    title: 'text-center',
    description: 'text-center',
    action: 'mt-2 items-center',
  },
});

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  const s = emptyState();
  return (
    <View className={s.root({ className })}>
      <View aria-hidden className={s.icon()}>{icon}</View>
      <Text variant="heading" className={s.title()}>{title}</Text>
      {description ? (
        <Text tone="muted" className={s.description()}>{description}</Text>
      ) : null}
      {action ? <View className={s.action()}>{action}</View> : null}
    </View>
  );
}
