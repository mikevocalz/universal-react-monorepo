// @sos/navigation — metadata-driven navigation shared across platforms (§9).
export { routes, TAB_ORDER, DRAWER_ORDER, DIRECTOR_TOOLS, type RouteKey } from './route-metadata';
export type { RouteMetadata, SplitBehavior } from './route-metadata';
export { SessionProvider, useSession, useCan, type Session } from './guards';
export { RouteGuard, type RouteGuardProps } from './guards';
export { AdaptiveSplit, SPLIT_VIEW_ENABLED, useSizeClass, type SizeClass } from './split-view';
