import { tv, type VariantProps } from 'tailwind-variants';
import { View, Text } from './tw';

const badge = tv({
  slots: {
    root: 'flex-row items-center gap-1 self-start rounded-full px-2.5 py-0.5',
    label: 'text-xs font-medium',
  },
  variants: {
    tone: {
      neutral: { root: 'bg-surface-sunken', label: 'text-text-muted' },
      primary: { root: 'bg-burgundy-100', label: 'text-burgundy-800' },
      accent: { root: 'bg-ember-100', label: 'text-ember-800' },
      success: { root: 'bg-ember-50', label: 'text-ember-700' },
      danger: { root: 'bg-danger', label: 'text-on-danger' },
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export interface BadgeProps extends VariantProps<typeof badge> {
  label: string;
  className?: string;
}

export function Badge({ label, tone, className }: BadgeProps) {
  const { root, label: labelCls } = badge({ tone });
  return (
    <View className={root({ className })}>
      <Text className={labelCls()}>{label}</Text>
    </View>
  );
}

// ---- domain-flavored badges (§7) — presentational only, props in ----------

export type VoicePart = 'soprano' | 'alto' | 'tenor' | 'bass';

const VOICE_LABEL: Record<VoicePart, string> = {
  soprano: 'Soprano', alto: 'Alto', tenor: 'Tenor', bass: 'Bass',
};

export function VoicePartBadge({ part, className }: { part: VoicePart; className?: string }) {
  return <Badge tone="primary" label={VOICE_LABEL[part]} className={className} />;
}

export function RoleBadge({ role, className }: { role: string; className?: string }) {
  return <Badge tone="accent" label={role} className={className} />;
}

export function SectionBadge({ section, className }: { section: string; className?: string }) {
  return <Badge tone="neutral" label={section} className={className} />;
}
