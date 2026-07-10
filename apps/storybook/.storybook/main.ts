import type { StorybookConfig } from '@storybook/react-vite';
import react from '@vitejs/plugin-react';
import reactNativeWeb from 'vite-plugin-react-native-web';

// Stories live co-located with components in packages/* (§3.2);
// this app only configures and aggregates.
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  addons: ['@storybook/addon-a11y'],
  stories: [
    '../../../packages/ui/*.stories.@(ts|tsx)',
    '../../../packages/ui/primitives/*.stories.@(ts|tsx)',
    '../../../packages/app/features/**/*.stories.@(ts|tsx)',
    '../../../packages/app/*/components/*.stories.@(ts|tsx)',
  ],
  viteFinal: async (viteConfig) => {
    viteConfig.plugins = [
      ...(viteConfig.plugins ?? []),
      react(),
      reactNativeWeb(),
    ];
    return viteConfig;
  },
};

export default config;
