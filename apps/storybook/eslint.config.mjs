import { baseConfig } from '@sos/config/eslint/base.mjs';

export default [...baseConfig(), { ignores: ['storybook-static/**'] }];
