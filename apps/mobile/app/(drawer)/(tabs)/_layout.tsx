import { useState } from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { routes, TAB_ORDER, type RouteMetadata } from '@sos/navigation';
import { BottomSheet, Button } from '@sos/ui';
import { palette } from '@sos/theme';
import { AccessoryHost } from '../../../components/AccessoryHost';

const TAB_FILES: Record<string, string> = {
  home: '(home)', events: 'events', create: 'create',
  community: 'community', profile: 'profile',
};

export default function TabsLayout() {
  const [createOpen, setCreateOpen] = useState(false);
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: palette.burgundy[700],
          tabBarInactiveTintColor: palette.ink[400],
          tabBarStyle: { borderTopColor: palette.ink[200] },
          tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
        }}
      >
        {TAB_ORDER.map((key) => {
          const meta: RouteMetadata = routes[key];
          return (
            <Tabs.Screen
              key={key}
              name={TAB_FILES[key]}
              options={{
                title: meta.title,
                headerShown: key !== 'home' && key !== 'create',
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name={(meta.icon ?? 'ellipse-outline') as never} size={size} color={color} />
                ),
              }}
              listeners={
                key === 'create'
                  ? { tabPress: (e) => { e.preventDefault(); setCreateOpen(true); } }
                  : undefined
              }
            />
          );
        })}
      </Tabs>
      <AccessoryHost />
      {/* §9: Create = contextual action sheet (role-aware actions grow in later prompts) */}
      <BottomSheet open={createOpen} onClose={() => setCreateOpen(false)} title="Create">
        <View style={{ gap: 12 }}>
          <Button fullWidth title="Post to Community" onPress={() => setCreateOpen(false)} />
          <Button fullWidth variant="outline" title="Prayer request" onPress={() => setCreateOpen(false)} />
        </View>
      </BottomSheet>
    </View>
  );
}
