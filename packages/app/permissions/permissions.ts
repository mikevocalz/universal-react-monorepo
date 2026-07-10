/**
 * §10 roles + dotted-verb permissions — central resolution utility.
 * STUB for PROMPT-5 guards; the real matrix + Supabase-backed session
 * lands in PROMPT-6 (auth/roles). Interface is stable; implementation grows.
 */

export const ROLES = [
  'guest', 'visitor', 'member', 'alumni', 'section_leader',
  'officer', 'director', 'admin', 'super_admin',
] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | 'events.view' | 'events.rsvp' | 'events.manage'
  | 'feed.view' | 'feed.post' | 'feed.moderate'
  | 'resources.view' | 'resources.upload'
  | 'media.view' | 'media.upload'
  | 'members.view' | 'members.manage'
  | 'attendance.view' | 'attendance.manage'
  | 'announcements.manage'
  | 'analytics.view'
  | 'roles.manage';

const RANK: Record<Role, number> = {
  guest: 0, visitor: 1, member: 2, alumni: 2, section_leader: 3,
  officer: 4, director: 5, admin: 6, super_admin: 7,
};

// permission → minimum rank (deny-by-default: unlisted = super_admin only)
const MIN_RANK: Record<Permission, number> = {
  'events.view': RANK.member,
  'events.rsvp': RANK.member,
  'events.manage': RANK.director,
  'feed.view': RANK.member,
  'feed.post': RANK.member,
  'feed.moderate': RANK.officer,
  'resources.view': RANK.member,
  'resources.upload': RANK.director,
  'media.view': RANK.member,
  'media.upload': RANK.director,
  'members.view': RANK.member,
  'members.manage': RANK.admin,
  'attendance.view': RANK.section_leader,
  'attendance.manage': RANK.director,
  'announcements.manage': RANK.director,
  'analytics.view': RANK.director,
  'roles.manage': RANK.admin,
};

export function can(role: Role, permission: Permission): boolean {
  return RANK[role] >= (MIN_RANK[permission] ?? RANK.super_admin);
}
