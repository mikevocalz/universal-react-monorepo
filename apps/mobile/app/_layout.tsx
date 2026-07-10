import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SessionProvider } from "@sos/navigation";
import { AppQueryProvider, PlaybackEngine, wireNotificationDeepLinks } from "@sos/app";
import "../global.css";

function NotificationLinks() {
  const router = useRouter();
  useEffect(
    () => wireNotificationDeepLinks((path) => router.push(path as never)),
    [router],
  );
  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SessionProvider>
          <AppQueryProvider>
            <PlaybackEngine />
            <NotificationLinks />
            <Stack>
              <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
              <Stack.Screen name="+not-found" options={{ headerShown: false }} />
            </Stack>
          </AppQueryProvider>
        </SessionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
