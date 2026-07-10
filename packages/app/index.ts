// @sos/app — universal business/domain logic (§3.1) and shared screens.
// Screens live in features/* (Solito pattern); domains are scaffolded via
// `pnpm gen domain <name>`.
export { HomeScreen } from './features/home/screen';
export { EventsScreen } from './features/events/screen';
export { EventDetailScreen } from './features/event-detail/screen';
export { CommunityScreen } from './features/community/screen';
export { MediaScreen } from './features/media/screen';
export { VideoScreen } from './features/video/screen';
export { ErrorScreen } from './features/error/screen';
export { SongDetailScreen } from './features/song-detail/screen';
export { ResourcesScreen } from './features/resources/screen';
export { DocumentsScreen } from './features/documents/screen';
export { PracticeScreen } from './features/practice/screen';
export { ProfileScreen } from './features/profile/screen';
export { SignInScreen } from './features/auth/sign-in/screen';
export { RegisterScreen } from './features/auth/register/screen';
export * from './auth';
export { can, ROLES, type Role, type Permission } from './permissions';
export { AppQueryProvider, createQueryClient } from './providers/query-provider';
export { createPersistedStore } from './state/create-persisted-store';
export { usePreferences } from './settings/store/preferences.store';
export { useUpcomingEvents, useRsvpEvent, eventsKeys, type EventSummary } from './events';
export { ServerIsland, SERVER_FUNCTIONS_ENABLED } from './rsc/ServerIsland';
export { AboutCard } from './about';
export { useServerRefresh } from './rsc/use-server-refresh';
export { CommentsSection, useComments, useAddComment, type CommentEntityType } from './comments';
export { useFeed, useCreatePost, useReport, type FeedPost } from './feed';
export { usePlayerStore, playbackService, PlaybackEngine, MiniPlayerDock, ExpandedPlayer, registerFocusHandler, requestAudioFocus, releaseAudioFocus, getAudioFocusOwner, type PlayerTrack, type AudioFocusOwner } from './player';
export { useMediaLibrary, filterForPublicSurface, type MediaItem } from './media';
export { useSongs, useSongDetail, type SongDetail, type SongSummary } from './songs';
export { useResourceFolders, useFolderItems, useRecentlyViewed, type ResourceFolder, type ResourceItem } from './resources';
export { useDocuments, type DocumentItem } from './documents';
export { toggleFavorite, listFavorites, type FavoriteEntityType } from './favorites';
export { recordDownload } from './downloads';
export { PartMappingEditor, listMappableVersions, saveMappingRules, logScoreAccess, type DetectedPartShape } from './scores';
