/** PROMPT-12 acceptance: signed-URL TTLs verified — scores shortest (§6/§11.1). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
// Direct file import (explicit .ts for node ESM) — the barrel re-exports
// extensionless client modules node cannot resolve.
import { createSignedUrl, BUCKETS } from '../supabase/storage/index.ts';

function fakeClient(captured: { bucket?: string; ttl?: number }) {
  return {
    storage: {
      from: (bucket: string) => ({
        createSignedUrl: async (_path: string, ttl: number) => {
          captured.bucket = bucket;
          captured.ttl = ttl;
          return { data: { signedUrl: `https://signed/${bucket}?ttl=${ttl}` }, error: null };
        },
      }),
    },
  } as never;
}

test('per-bucket TTLs: scores 5min < resources 15min < avatars 1h', async () => {
  const expectations: [keyof typeof BUCKETS, number][] = [
    ['scores', 300], ['resources', 900], ['avatars', 3600],
  ];
  for (const [bucket, ttl] of expectations) {
    const captured: { bucket?: string; ttl?: number } = {};
    await createSignedUrl(fakeClient(captured), BUCKETS[bucket], 'x/y.pdf');
    assert.equal(captured.bucket, BUCKETS[bucket]);
    assert.equal(captured.ttl, ttl, `${bucket} must sign for ${ttl}s`);
  }
});

test('signed-URL failure throws — no silent fallbacks to raw paths', async () => {
  const failing = {
    storage: { from: () => ({ createSignedUrl: async () => ({ data: null, error: { message: 'denied' } }) }) },
  } as never;
  await assert.rejects(() => createSignedUrl(failing, BUCKETS.scores, 'p'), /denied/);
});
