import { z } from 'zod';

/**
 * §13.2 env discipline: every app validates env at startup/build.
 * Missing or malformed env fails the build — it does not limp into runtime.
 */
export function createEnv<T extends z.ZodRawShape>(
  shape: T,
  source: Record<string, string | undefined>,
): z.infer<z.ZodObject<T>> {
  const parsed = z.object(shape).safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data as z.infer<z.ZodObject<T>>;
}
