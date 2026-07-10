import type { CommentEntityType } from '../types';

/** Polymorphic key factory — the same keys serve every entity type (§3.1). */
export const commentsKeys = {
  all: ['comments'] as const,
  entity: (entityType: CommentEntityType, entityId: string) =>
    [...commentsKeys.all, entityType, entityId] as const,
};
