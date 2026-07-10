import type { NextConfig } from 'next'

// Turbopack (Next 16 default). webpack is unusable in this workspace — its
// FileSystemInfo snapshot walker dies with RangeError on the pnpm symlink
// forest. RN globals (__DEV__) come from a runtime shim imported in the root
// layout instead of DefinePlugin.
const nextConfig: NextConfig = {
  transpilePackages: [
    '@sos/ui',
    '@sos/app',
    '@sos/navigation',
    '@expo/html-elements',
    'expo-image',
    'expo-modules-core',
    'expo',
    'react-native',
    'react-native-web',
    'react-native-css-interop',
    'nativewind',
  ],
  turbopack: {
    resolveAlias: {
      'react-native': 'react-native-web',
    },
    resolveExtensions: [
      '.web.tsx', '.web.ts', '.web.js',
      '.tsx', '.ts', '.jsx', '.js', '.mjs', '.json',
    ],
  },
}

export default nextConfig
