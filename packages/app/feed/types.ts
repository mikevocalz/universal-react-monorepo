export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  voicePart?: 'soprano' | 'alto' | 'tenor' | 'bass';
  body: string;
  imagePaths: string[];
  postType: 'post' | 'celebration' | 'prayer_request';
  pinned: boolean;
  createdAt: string;
  reactions: { key: string; glyph: string; count: number; reacted?: boolean }[];
  commentCount: number;
}

export type FeedScope = 'all' | 'my-section' | 'alumni';
