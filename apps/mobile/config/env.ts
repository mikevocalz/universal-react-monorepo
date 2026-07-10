import { z } from 'zod';
import { createEnv } from '@sos/shared/zod';

// §13.2 — native app env. EXPO_PUBLIC_* only; secrets never ship in the app.
// Supabase keys become required when PROMPT-6 wires auth.
export const env = createEnv(
  {
    EXPO_PUBLIC_SUPABASE_URL: z.url().optional(),
    EXPO_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
    EXPO_PUBLIC_APP_URL: z.url().default('https://app.sosinspires.org'),
  },
  {
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    EXPO_PUBLIC_APP_URL: process.env.EXPO_PUBLIC_APP_URL,
  },
);
