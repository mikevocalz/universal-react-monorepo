'use client';
/** §11 notifications — Expo Notifications end-to-end (native side).
 *  Token registration writes push_tokens (RLS: own-row); deep links resolve
 *  through the app router; sends happen server-side (edge function) AFTER
 *  checking notification_preferences. */
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import type { AppSupabaseClient } from '@sos/supabase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerPushToken(client: AppSupabaseClient): Promise<string | null> {
  if (!Device.isDevice) return null;
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return null;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Songs of Solomon',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    await Notifications.setNotificationChannelAsync('rehearsals', {
      name: 'Rehearsals & events',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const token = (await Notifications.getExpoPushTokenAsync()).data;
  const { data: userData } = await client.auth.getUser();
  if (userData.user) {
    await client.from('push_tokens').upsert({
      user_id: userData.user.id, token, platform: Platform.OS,
      last_seen_at: new Date().toISOString(),
    } as never, { onConflict: 'token' } as never);
  }
  return token;
}

/** Deep links: notification data carries the web path (§13.2 single source);
 *  the router resolves it (split-column resolution rides the router, §9.1). */
export function wireNotificationDeepLinks(navigate: (path: string) => void): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const path = response.notification.request.content.data?.path;
    if (typeof path === 'string') navigate(path);
  });
  return () => sub.remove();
}

/** Local reminders (event/rehearsal) — §11. */
export async function scheduleEventReminder(eventId: string, title: string, startsAt: string) {
  const fireAt = new Date(new Date(startsAt).getTime() - 60 * 60_000); // 1h before
  if (fireAt <= new Date()) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Tonight: ' + title,
      body: 'Starts in one hour — check dress code and music.',
      data: { path: `/events/${eventId}` },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fireAt },
  });
}
