import { baseConfig } from '@sos/config/eslint/base.mjs';

// This package IS the sanctioned @supabase/* import site (§3.3) —
// the backend-direct restriction doesn't apply to itself.
export default [...baseConfig(), { rules: { 'no-restricted-imports': 'off' } }];
