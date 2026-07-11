import type { ExpoConfig } from 'expo/config';
import { palette } from '@sos/theme';

// §13.2 — typed Expo config. Launch assets live in apps/mobile/assets;
// brand assets live in packages/assets.
const config: ExpoConfig = {
  name: 'Songs of Solomon',
  slug: 'sos-inspires',
  scheme: 'sosinspires',
  version: '0.1.0',
  orientation: 'default', // §9.1: no orientation lock on tablets; phone lock arrives with the size-class gate
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'org.sosinspires.app',
    supportsTablet: true,
    associatedDomains: ['applinks:app.sosinspires.org'],
    infoPlist: {
      // Persistent audio player (§11): background playback
      UIBackgroundModes: ['audio'],
    },
  },
  android: {
    package: 'org.sosinspires.app',
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: palette.ink[50], // black monogram needs the cream field
    },
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [{ scheme: 'https', host: 'app.sosinspires.org' }],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },
  web: {
    bundler: 'metro',
    output: 'single', // required while reactServerFunctions is in preview
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: palette.ink[50],
        dark: { backgroundColor: palette.ink[50] },
      },
    ],
    [
      'expo-font',
      {
        fonts: [
          '../../packages/assets/fonts/Fraunces-Variable.ttf',
          '../../packages/assets/fonts/Fraunces-Italic-Variable.ttf',
          '../../packages/assets/fonts/Inter-Variable.ttf',
          '../../packages/assets/fonts/Inter-Italic-Variable.ttf',
        ],
      },
    ],
    'expo-web-browser',
    'expo-image',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
    // §4.1: Server FUNCTIONS only — reactServerComponentRoutes stays OFF
    // (no Stack/Tabs/Drawer support + no EAS Update for server-rendered trees).
    reactServerFunctions: true,
  },
  updates: {
    // runtimeVersion policy for expo-updates; channels configured in eas.json
    url: undefined,
  },
  runtimeVersion: { policy: 'appVersion' },
};

export default config;
