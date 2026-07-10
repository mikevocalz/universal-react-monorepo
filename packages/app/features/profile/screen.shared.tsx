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
import { useDownloads, removeDownload, storageUsageBytes } from '../../offline';
import { useNotificationPrefs, NOTIFICATION_KINDS } from '../../notifications';

const KIND_LABEL: Record<string, string> = {
  event_reminder: 'Event & rehearsal reminders',
  new_resource: 'New music & resources',
  announcement: 'Announcements',
  mention: 'Mentions',
  comment_reply: 'Comment replies',
  birthday: 'Birthdays',
  director_message: 'Director messages',
  download_complete: 'Download complete',
};

function NotificationPrefsCard() {
  const prefs = useNotificationPrefs();
  return (
    <Card className="gap-3">
      <Heading level={2} size="title" className="text-lg">Notifications</Heading>
      {NOTIFICATION_KINDS.map((kind) => (
        <Switch
          key={kind}
          value={prefs.enabled[kind]}
          onChange={() => prefs.toggle(kind)}
          label={KIND_LABEL[kind] ?? kind}
        />
      ))}
    </Card>
  );
}

function DownloadsCard() {
  // zustand v5: selectors must return stable refs — derive arrays AFTER selecting
  const entriesMap = useDownloads((s) => s.entries);
  const entries = Object.values(entriesMap);
  const usageMb = (storageUsageBytes() / (1024 * 1024)).toFixed(1);
  if (!entries.length) return null;
  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <Heading level={2} size="title" className="text-lg">Downloads</Heading>
        <Text variant="caption" tone="muted">{usageMb} MB</Text>
      </View>
      {entries.map((e) => (
        <View key={e.key} className="flex-row items-center gap-3">
          <View className="flex-1 gap-0.5">
            <Text numberOfLines={1}>{e.title}</Text>
            <Text variant="caption" tone="muted">
              {e.status === 'downloading' ? `${Math.round(e.progress * 100)}%` : e.status}
            </Text>
          </View>
          <Button title="Remove" variant="ghost" size="sm" onPress={() => removeDownload(e.key)} />
        </View>
      ))}
    </Card>
  );
}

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

        <NotificationPrefsCard />
        <DownloadsCard />

        <Button title="Sign out" variant="outline"
          onPress={() => void signOut().catch(() => undefined)} />
      </Container>
    </ScrollView>
  );
}
