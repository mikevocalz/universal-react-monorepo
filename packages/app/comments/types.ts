/** §3.1 universality: ONE comments domain keyed by (entity_type, entity_id). */
export type CommentEntityType =
  | 'post' | 'event' | 'song' | 'rehearsal' | 'media_item' | 'announcement' | 'document';

export interface CommentItem {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
  parentCommentId?: string;
}
