/**
 * PROMPT-6 contract tests — client-side permission matrix.
 * MUST stay in lockstep with the SQL seed in
 * supabase/migrations/20260709120000_identity_baseline/up.sql (role_permissions).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { can, type Role, type Permission } from '@sos/app/permissions';

const ALLOW: [Role, Permission][] = [
  ['member', 'events.view'],
  ['member', 'events.rsvp'],
  ['member', 'feed.post'],
  ['alumni', 'feed.view'],
  ['section_leader', 'attendance.view'],
  ['officer', 'feed.moderate'],
  ['director', 'events.manage'],
  ['director', 'resources.upload'],
  ['director', 'announcements.manage'],
  ['director', 'analytics.view'],
  ['admin', 'members.manage'],
  ['admin', 'roles.manage'],
  ['super_admin', 'roles.manage'],
];

const DENY: [Role, Permission][] = [
  ['guest', 'events.view'],
  ['guest', 'feed.view'],
  ['visitor', 'feed.post'],
  ['member', 'resources.upload'],
  ['member', 'feed.moderate'],
  ['member', 'members.manage'],
  ['alumni', 'attendance.view'],
  ['section_leader', 'feed.moderate'],
  ['officer', 'events.manage'],
  ['director', 'roles.manage'],
  ['director', 'members.manage'],
];

test('permission matrix — allowed pairs', () => {
  for (const [role, perm] of ALLOW) {
    assert.equal(can(role, perm), true, `${role} should have ${perm}`);
  }
});

test('permission matrix — denied pairs (deny-by-default)', () => {
  for (const [role, perm] of DENY) {
    assert.equal(can(role, perm), false, `${role} must NOT have ${perm}`);
  }
});
