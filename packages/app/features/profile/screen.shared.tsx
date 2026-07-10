'use client';
import { View, ScrollView } from '@sos/ui/tw';
import {
  Container, ProfileHeader, Card, Text, Heading, Switch, Button,
} from '@sos/ui';
import { setThemePreference } from '@sos/theme/switch';
import { useSession } from '../../auth/session';
import { signOut } from '../../auth';
import { usePreferences } from '../../settings/store/preferences.store';
import { useRecentlyViewed } from '../../resources';
import { usePractice } from '../../practice';

// §11 Profile: voice part, stats, saved activity, settings, privacy, theme.
export function ProfileScreen() {
  const session = useSession();
  const prefs = usePreferences();
  const recent = useRecentlyViewed((s) => s.entries);
  const learned = usePractice((s) => s.learnedSections);

  const cycleTheme = () => {
    const next =
      prefs.themePreference === 'system' ? 'dark'
      : prefs.themePreference === 'dark' ? 'light'
      : 'system';
    prefs.setThemePreference(next);
    setThemePreference(next);
  };

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="detail" className="gap-5 py-6">
        <ProfileHeader
          name={session.displayName ?? 'Member'}
          voicePart={session.voicePart}
          role={session.role === 'member' ? undefined : session.role}
          stats={[
            { label: 'Sections learned', value: String(learned) },
            { label: 'Recently viewed', value: String(recent.length) },
            { label: 'Role', value: session.role },
          ]}
        />

        <Card className="gap-4">
          <Heading level={2} size="title" className="text-lg">Appearance</Heading>
          <View className="flex-row items-center justify-between">
            <View className="gap-0.5">
              <Text className="font-medium">Theme</Text>
              <Text variant="caption" tone="muted">Follows your system unless overridden</Text>
            </View>
            <Button
              title={prefs.themePreference === 'system' ? 'System' :
                prefs.themePreference === 'dark' ? 'Dark' : 'Light'}
              variant="outline" size="sm" onPress={cycleTheme}
            />
          </View>
          <Switch
            value={prefs.reducedMotionOverride}
            onChange={prefs.setReducedMotionOverride}
            label="Reduce motion"
          />
        </Card>

        <Card className="gap-3">
          <Heading level={2} size="title" className="text-lg">Privacy</Heading>
          <Text variant="caption" tone="muted">
            Directory visibility is managed with your director. Members under 18
            are always listed as first name + section only — this cannot be
            changed from the app (§6).
          </Text>
        </Card>

        <Button title="Sign out" variant="outline"
          onPress={() => void signOut().catch(() => undefined)} />
      </Container>
    </ScrollView>
  );
}
