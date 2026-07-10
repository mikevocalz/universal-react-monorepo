/** Favorites are polymorphic — same table/shape for songs AND documents. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toggleFavorite } from '../app/favorites/favorites.repository.ts';

interface Captured { table?: string; inserted?: Record<string, unknown>; deleted?: Record<string, unknown> }

function fakeClient(captured: Captured) {
  const del: Record<string, unknown> = {};
  const chain = () => del;
  (del as Record<string, unknown>).eq = (k: string, v: unknown) => {
    (captured.deleted ??= {})[k] = v;
    return del;
  };
  (del as { then: unknown }).then = (r: (v: unknown) => void) => r({ error: null });
  return {
    from: (table: string) => {
      captured.table = table;
      return {
        insert: (row: Record<string, unknown>) => {
          captured.inserted = row;
          return { then: (r: (v: unknown) => void) => r({ error: null }) };
        },
        delete: chain,
      };
    },
    auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
  } as never;
}

test('favorite writes the polymorphic key for song AND document', async () => {
  for (const entityType of ['song', 'document'] as const) {
    const captured: Captured = {};
    await toggleFavorite(fakeClient(captured), entityType, 'e1', false);
    assert.equal(captured.table, 'favorites');
    assert.equal(captured.inserted?.entity_type, entityType);
    assert.equal(captured.inserted?.entity_id, 'e1');
  }
});

test('unfavorite deletes by the same polymorphic key', async () => {
  const captured: Captured = {};
  await toggleFavorite(fakeClient(captured), 'song', 'e2', true);
  assert.equal(captured.deleted?.entity_type, 'song');
  assert.equal(captured.deleted?.entity_id, 'e2');
  assert.equal(captured.deleted?.user_id, 'u1');
});
