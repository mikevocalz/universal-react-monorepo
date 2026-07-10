import type { FeedScope } from '../types';

export const feedKeys = {
  all: ['feed'] as const,
  list: (scope: FeedScope) => [...feedKeys.all, 'list', scope] as const,
};
