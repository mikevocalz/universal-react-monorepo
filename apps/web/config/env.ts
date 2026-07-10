import { z } from 'zod';
import { createEnv } from '@sos/shared/zod';

/**
 * §13.2 — the single Next app (public site + member app + Payload admin).
 * Client vars are NEXT_PUBLIC_*; server-only secrets (PAYLOAD_SECRET,
 * SUPABASE_SERVICE_ROLE_KEY, DATABASE_URL) must NEVER get a NEXT_PUBLIC_
 * prefix (§6). Optional keys become required as their consumers land.
 */
export const env = createEnv(
  {
    NEXT_PUBLIC_SUPABASE_URL: z.url().optional(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
    NEXT_PUBLIC_SITE_URL: z.url().default('https://www.sosinspires.org'),
    PAYLOAD_SECRET: z.string().min(1).optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
    DATABASE_URL: z.url().optional(),
  },
  {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    DATABASE_URL: process.env.DATABASE_URL,
  },
);
