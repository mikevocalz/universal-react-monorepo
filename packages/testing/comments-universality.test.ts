/**
 * PROMPT-10 acceptance: ONE comments system serves posts AND a second entity
 * type without forks. The repository takes an injected client, so a fake
 * records exactly what would hit Postgres for each entity type.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
// Direct file imports (explicit .ts for node ESM) — the barrel pulls in
// RN screens that node cannot resolve; the domain seam is what we test.
import { listComments, addComment } from '../app/comments/repository/comments.repository.ts';
import { commentsKeys } from '../app/comments/queries/comments.keys.ts';

interface Captured {
  table?: string;
  filters: Record<string, unknown>;
  inserted?: Record<string, unknown>;
}

function fakeClient(captured: Captured) {
  const builder: Record<string, unknown> = {};
  const chain = (name: string) =>
    ((...args: unknown[]) => {
      if (name === 'eq') captured.filters[String(args[0])] = args[1];
      if (name === 'insert') captured.inserted = args[0] as Record<string, unknown>;
      return builder;
    });
  for (const m of ['select', 'eq', 'order', 'limit', 'gt', 'insert']) builder[m] = chain(m);
  (builder as { then: unknown }).then = (resolve: (v: unknown) => void) =>
    resolve({ data: [], error: null });
  return {
    from: (table: string) => {
      captured.table = table;
      return builder;
    },
    auth: { getUser: async () => ({ data: { user: { id: 'user-1' } } }) },
  } as never;
}

test('comments repository is entity-agnostic: post AND event hit the same table/shape', async () => {
  for (const entityType of ['post', 'event'] as const) {
    const captured: Captured = { filters: {} };
    await listComments(fakeClient(captured), entityType, 'entity-9');
    assert.equal(captured.table, 'comments');
    assert.equal(captured.filters.entity_type, entityType);
    assert.equal(captured.filters.entity_id, 'entity-9');
    assert.equal(captured.filters.moderation_status, 'visible');
  }
});

test('addComment writes the polymorphic key for any entity type', async () => {
  for (const entityType of ['post', 'event'] as const) {
    const captured: Captured = { filters: {} };
    await addComment(fakeClient(captured), entityType, 'entity-9', 'Beautiful sound tonight');
    assert.equal(captured.table, 'comments');
    assert.equal(captured.inserted?.entity_type, entityType);
    assert.equal(captured.inserted?.entity_id, 'entity-9');
    assert.equal(captured.inserted?.author_id, 'user-1');
  }
});

test('query keys namespace per entity type — no cache collisions', () => {
  assert.notDeepEqual(commentsKeys.entity('post', 'x'), commentsKeys.entity('event', 'x'));
  assert.deepEqual(commentsKeys.entity('event', 'x'), ['comments', 'event', 'x']);
});
