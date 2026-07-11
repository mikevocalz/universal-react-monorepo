import type { RouteMetadata } from './types';

/**
 * §9 — the metadata-driven navigation registry. Single source of truth for
 * titles, icons, gating, deep links, drawer/tab membership, and §9.1 split
 * behavior. Route FILES live only in apps/*; they consume this.
 */
export const routes = {
  home: {
    key: 'home', title: 'Home', icon: 'home-outline', auth: true,
    path: '/home', tab: true, drawer: true, splitBehavior: 'full-width',
    toolbar: ['search', 'notifications'], accessories: ['mini-player', 'tonight-rehearsal'],
  },
  events: {
    key: 'events', title: 'Events', icon: 'calendar-outline', auth: true,
    permission: 'events.view', path: '/events', tab: true, drawer: true,
    splitBehavior: 'list', toolbar: ['view-toggle', 'filter'],
  },
  create: {
    key: 'create', title: 'Create', icon: 'add-circle-outline', auth: true,
    permission: 'feed.post', path: '/create', tab: true, drawer: false,
    splitBehavior: 'full-width',
  },
  community: {
    key: 'community', title: 'Community', icon: 'people-outline', auth: true,
    permission: 'feed.view', path: '/community', tab: true, drawer: true,
    splitBehavior: 'full-width', toolbar: ['search'],
  },
  profile: {
    key: 'profile', title: 'Profile', icon: 'person-outline', auth: true,
    path: '/profile', tab: true, drawer: false, splitBehavior: 'full-width',
  },
  media: {
    key: 'media', title: 'Media', icon: 'play-circle-outline', auth: true,
    permission: 'media.view', path: '/media', drawer: true, splitBehavior: 'list',
  },
  resources: {
    key: 'resources', title: 'Resources', icon: 'folder-open-outline', auth: true,
    permission: 'resources.view', path: '/resources', drawer: true,
    splitBehavior: 'detail-inspector', toolbar: ['search', 'sort'],
  },
  songs: {
    key: 'songs', title: 'Songs', icon: 'musical-notes-outline', auth: true,
    permission: 'resources.view', path: '/songs', drawer: true, splitBehavior: 'list',
  },
  rehearsals: {
    key: 'rehearsals', title: 'Rehearsals', icon: 'mic-outline', auth: true,
    permission: 'events.view', path: '/rehearsals', drawer: true, splitBehavior: 'list',
  },
  documents: {
    key: 'documents', title: 'Documents', icon: 'document-text-outline', auth: true,
    permission: 'resources.view', path: '/documents', drawer: true, splitBehavior: 'list',
  },
  directory: {
    key: 'directory', title: 'Member Directory', icon: 'book-outline', auth: true,
    permission: 'members.view', path: '/directory', drawer: true, splitBehavior: 'list',
  },
  search: {
    key: 'search', title: 'Search', icon: 'search-outline', auth: true,
    path: '/search', drawer: true, splitBehavior: 'full-width',
  },
  favorites: {
    key: 'favorites', title: 'Favorites', icon: 'heart-outline', auth: true,
    path: '/favorites', drawer: true, splitBehavior: 'list',
  },
  downloads: {
    key: 'downloads', title: 'Downloads', icon: 'download-outline', auth: true,
    path: '/downloads', drawer: true, splitBehavior: 'list',
  },
  // Director Tools (§9) — permission-gated drawer section
  announcements: {
    key: 'announcements', title: 'Announcements', icon: 'megaphone-outline', auth: true,
    permission: 'announcements.manage', path: '/director/announcements', drawer: true,
    splitBehavior: 'list',
  },
  members: {
    key: 'members', title: 'Members', icon: 'people-circle-outline', auth: true,
    permission: 'members.manage', path: '/director/members', drawer: true,
    splitBehavior: 'list',
  },
  attendance: {
    key: 'attendance', title: 'Attendance', icon: 'checkbox-outline', auth: true,
    permission: 'attendance.manage', path: '/director/attendance', drawer: true,
    splitBehavior: 'list',
  },
  uploads: {
    key: 'uploads', title: 'Upload Center', icon: 'cloud-upload-outline', auth: true,
    permission: 'resources.upload', path: '/director/uploads', drawer: true,
    splitBehavior: 'full-width',
  },
  analytics: {
    key: 'analytics', title: 'Analytics', icon: 'stats-chart-outline', auth: true,
    permission: 'analytics.view', path: '/director/analytics', drawer: true,
    splitBehavior: 'full-width',
  },
  moderation: {
    key: 'moderation', title: 'Moderation', icon: 'shield-outline', auth: true,
    permission: 'feed.moderate', path: '/director/moderation', drawer: true,
    splitBehavior: 'list',
  },
  settings: {
    key: 'settings', title: 'Settings', icon: 'settings-outline', auth: true,
    path: '/settings', drawer: true, splitBehavior: 'full-width',
  },
} as const satisfies Record<string, RouteMetadata>;

export type RouteKey = keyof typeof routes;

export const TAB_ORDER: RouteKey[] = ['home', 'events', 'create', 'community', 'profile'];

/** §9 drawer order (Director Tools listed separately; gated by permission). */
// songs + documents live inside Resources (user design)
export const DRAWER_ORDER: RouteKey[] = [
  'home', 'events', 'community', 'media', 'resources', 'rehearsals',
  'directory', 'search', 'favorites', 'downloads',
];
export const DIRECTOR_TOOLS: RouteKey[] = [
  'announcements', 'members', 'attendance', 'uploads', 'analytics', 'moderation',
];
