/**
 * RN globals for web bundlers (Turbopack has no DefinePlugin): transpiled RN
 * packages (@expo/html-elements etc.) read __DEV__ at module scope. Imported
 * FIRST by tw.tsx/primitives so ordering holds for every entry point (Next
 * error/not-found boundaries evaluate outside the root layout's graph).
 * Native already defines __DEV__; the guard makes this a no-op there.
 */
declare const globalThis: Record<string, unknown>;
declare const process: { env: Record<string, string | undefined> };
if (typeof globalThis.__DEV__ === 'undefined') {
  globalThis.__DEV__ =
    typeof process !== 'undefined' ? process.env.NODE_ENV !== 'production' : false;
}
export {};
