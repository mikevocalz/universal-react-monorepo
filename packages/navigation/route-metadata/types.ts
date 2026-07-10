import type { Permission } from '@sos/app/permissions';

/** §9.1 — how a surface behaves inside an AdaptiveSplit on regular width. */
export type SplitBehavior =
  | 'full-width'        // Home, feed, composer — never split
  | 'list'              // primary column (master list)
  | 'detail'            // secondary column
  | 'detail-inspector'; // secondary + inspector pane earns its place

export interface RouteMetadata {
  /** Route key — matches the expo-router segment and web path segment. */
  key: string;
  title: string;
  /** Ionicons name (mobile) — web nav renders text links. */
  icon?: string;
  /** null = public; otherwise requires an authenticated session. */
  auth: boolean;
  /** Additional permission gate (deny-by-default beyond auth). */
  permission?: Permission;
  /** Absolute web path (app.sosinspires.org) + universal/deep link target. */
  path: string;
  /** Native deep link (scheme sosinspires://) — defaults to path. */
  deepLink?: string;
  tab?: boolean;
  drawer?: boolean;
  breadcrumb?: string;
  splitBehavior: SplitBehavior;
  /** Contextual toolbar action keys per §9 (wired per-surface). */
  toolbar?: string[];
  /** Tab-bar accessory kinds this surface may show (§9). */
  accessories?: string[];
}
