export interface MediaItem {
  id: string;
  kind: 'audio' | 'video' | 'image';
  title: string;
  description?: string;
  /** private storage path or Bunny CDN id — resolved to a playable URL by the repository */
  path?: string;
  bunnyVideoId?: string;
  posterUri?: string;
  durationSeconds?: number;
  collection?: string;
  recordedAt?: string;
  isPublic: boolean;
  featured: boolean;
}
