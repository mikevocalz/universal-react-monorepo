/** §6 acceptance: media-consent flag filters verified for public surfaces. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterForPublicSurface } from '../app/media/consent.ts';
import type { MediaItem } from '../app/media/types.ts';

const item = (id: string, isPublic: boolean): MediaItem => ({
  id, kind: 'video', title: id, isPublic, featured: false,
});

test('public surfaces only ever see publish-approved media', () => {
  const items = [item('a', true), item('b', false), item('c', false), item('d', true)];
  const publicItems = filterForPublicSurface(items);
  assert.deepEqual(publicItems.map((m) => m.id), ['a', 'd']);
});

test('nothing slips through an all-private library', () => {
  assert.equal(filterForPublicSurface([item('x', false)]).length, 0);
});
