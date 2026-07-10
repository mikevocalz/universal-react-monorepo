import { Drawer } from 'expo-router/drawer';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  routes, DRAWER_ORDER, DIRECTOR_TOOLS, useSession,
  type RouteKey, type RouteMetadata,
} from '@sos/navigation';
import { can } from '@sos/app/permissions';
import { DrawerContent } from '@sos/ui';
import { palette } from '@sos/theme';

function useDrawerGroups() {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();

  // Tab surfaces have real routes; everything else lands on coming-soon
  // until its prompt ships the surface.
  const BUILT: Partial<Record<RouteKey, string>> = {
    home: '/(drawer)/(tabs)/(home)',
    events: '/(drawer)/(tabs)/events',
    community: '/(drawer)/(tabs)/community',
    profile: '/(drawer)/(tabs)/profile',
    media: '/(drawer)/media',
    resources: '/(drawer)/resources',
    documents: '/(drawer)/documents',
    songs: '/(drawer)/practice',
    search: '/(drawer)/search',
    directory: '/(drawer)/directory',
  };

  const item = (key: RouteKey) => {
    const meta: RouteMetadata = routes[key];
    const target = BUILT[key] ?? `/coming-soon?title=${encodeURIComponent(meta.title)}`;
    return {
      key,
      label: meta.title,
      icon: <Ionicons name={(meta.icon ?? 'ellipse-outline') as never} size={20} color={palette.ink[600]} />,
      active: pathname.startsWith(meta.path),
      onPress: () => router.push(target as never),
    };
  };

  const main = DRAWER_ORDER.filter((k) => {
    const meta: RouteMetadata = routes[k];
    return !meta.permission || can(session.role, meta.permission);
  }).map(item);

  // §9: Director Tools — permission-gated section, zero footprint otherwise
  const director = DIRECTOR_TOOLS.filter((k) => {
    const meta: RouteMetadata = routes[k];
    return meta.permission && can(session.role, meta.permission);
  }).map(item);

  const groups = [{ items: main }];
  if (director.length) groups.push({ title: 'Director Tools', items: director } as never);
  groups.push({ title: undefined, items: [item('settings')] } as never);
  return groups;
}

function SosDrawerContent() {
  const session = useSession();
  const groups = useDrawerGroups();
  return (
    <DrawerContent
      name={session.displayName ?? 'Member'}
      voicePart={session.voicePart}
      role={session.role === 'member' ? undefined : session.role}
      groups={groups}
    />
  );
}

export default function DrawerLayout() {
  return (
    <Drawer
      drawerContent={SosDrawerContent}
      screenOptions={{ headerShown: false, drawerStyle: { width: 300 } }}
    >
      <Drawer.Screen name="(tabs)" />
    </Drawer>
  );
}
