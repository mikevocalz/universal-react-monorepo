import type { MediaItem } from './types';

/**
 * §6: the media-release flag is respected EVERYWHERE media surfaces.
 * RLS + the publish workflow enforce it server-side; this is the client-side
 * guard for PUBLIC surfaces (apps/site, share sheets): only rows the publish
 * workflow marked public (which requires media releases for every featured
 * minor) may appear.
 */
export function filterForPublicSurface(items: MediaItem[]): MediaItem[] {
  return items.filter((m) => m.isPublic);
}
