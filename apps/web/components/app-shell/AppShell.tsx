'use client';
/**
 * Member web chrome — dvnt-monorepo AppShell pattern (IG/X structure):
 *  - ≥1024px  left rail, expanded (icon + label, 244px) · center content
 *  - ≥768px   left rail, icon-only (78px) · center
 *  - <768px   sticky top header · bottom tab bar
 * Mounted once in the (app) layout so nav never remounts across navigation.
 * Items come from the @sos/navigation registry, permission-filtered.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { routes, TAB_ORDER, DRAWER_ORDER, DIRECTOR_TOOLS, useCan, useSession, type RouteKey, type RouteMetadata } from '@sos/navigation';
import { can } from '@sos/app/permissions';

const GLYPH: Partial<Record<RouteKey, string>> = {
  home: '⌂', events: '🗓', community: '💬', media: '▶', resources: '📁',
  songs: '♪', rehearsals: '🎤', documents: '📄', directory: '👥',
  search: '🔍', favorites: '♥', downloads: '↓', profile: '👤',
  announcements: '📣', members: '👥', attendance: '✓', uploads: '↑',
  analytics: '📊', moderation: '🛡', settings: '⚙',
};

// surfaces with real routes today; the rest wait on their prompts
const LIVE: RouteKey[] = [
  'home', 'events', 'community', 'media', 'resources', 'documents',
  'songs', 'search', 'directory', 'profile',
];

function useWidth() {
  const [w, setW] = useState(1280);
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return w;
}

function RailItem({ k, expanded }: { k: RouteKey; expanded: boolean }) {
  const meta: RouteMetadata = routes[k];
  const pathname = usePathname();
  const allowed = useCan(meta.permission);
  if (!allowed) return null;
  const path = k === 'songs' ? '/practice' : meta.path;
  const active = pathname.startsWith(path);
  return (
    <Link
      href={path}
      aria-current={active ? 'page' : undefined}
      title={expanded ? undefined : meta.title}
      className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-[15px] transition-colors duration-fast motion-reduce:transition-none ${
        active ? 'bg-surface-sunken font-semibold text-primary' : 'text-text-muted hover:bg-surface-sunken/60 hover:text-text'
      } ${expanded ? '' : 'justify-center px-0'}`}
    >
      <span aria-hidden className="w-6 text-center text-lg leading-none">{GLYPH[k] ?? '·'}</span>
      {expanded ? <span>{meta.title}</span> : null}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const width = useWidth();
  const session = useSession();
  const phone = width < 768;
  const expanded = width >= 1024;
  const railW = expanded ? 244 : 78;

  const railItems = DRAWER_ORDER.filter((k) => {
    const meta: RouteMetadata = routes[k];
    return LIVE.includes(k) && (!meta.permission || can(session.role, meta.permission));
  });
  const director = DIRECTOR_TOOLS.filter((k) => {
    const meta: RouteMetadata = routes[k];
    return meta.permission && can(session.role, meta.permission);
  });

  if (phone) {
    return (
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-surface-raised/90 px-4 backdrop-blur-md">
          <Link href="/home" className="flex items-center gap-2 font-semibold text-text">
            <Image src="/logo.svg" alt="" width={26} height={26} />
            SOS Inspires
          </Link>
          <Link href="/search" aria-label="Search" className="text-lg text-text-muted">🔍</Link>
        </header>
        <div className="flex min-h-0 flex-1 flex-col pb-16 [&>*]:flex-1">{children}</div>
        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-stretch border-t border-border bg-surface-raised/95 backdrop-blur-md"
        >
          {TAB_ORDER.filter((k) => k !== 'create').map((k) => (
            <TabItem key={k} k={k} />
          ))}
        </nav>
      </div>
    );
  }

  return (
    <div
      className="mx-auto grid min-h-dvh w-full max-w-screen-2xl"
      style={{ gridTemplateColumns: `${railW}px minmax(0, 1fr)` }}
    >
      <aside className="sticky top-0 flex h-dvh flex-col gap-1 border-r border-border px-3 py-5">
        <Link href="/home" className={`mb-4 flex items-center gap-3 px-2 font-semibold text-text ${expanded ? '' : 'justify-center'}`}>
          <Image src="/logo.svg" alt="Songs of Solomon" width={34} height={34} />
          {expanded ? <span className="font-display text-lg">SOS Inspires</span> : null}
        </Link>
        <nav aria-label="Primary" className="flex flex-1 flex-col gap-1">
          {railItems.map((k) => <RailItem key={k} k={k} expanded={expanded} />)}
          {director.length ? (
            <>
              <div className={`pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-text-muted ${expanded ? 'px-4' : 'text-center'}`}>
                {expanded ? 'Director' : '—'}
              </div>
              {director.map((k) => <RailItem key={k} k={k} expanded={expanded} />)}
            </>
          ) : null}
          <div className="flex-1" />
          {/* Create pinned to the rail bottom (dvnt pattern) */}
          <Link
            href="/community"
            className={`flex items-center justify-center gap-2 rounded-full bg-primary py-3 font-semibold text-on-primary transition-opacity duration-fast hover:opacity-90 motion-reduce:transition-none ${expanded ? 'px-4' : 'px-0'}`}
          >
            <span aria-hidden>＋</span>
            {expanded ? <span>Create</span> : null}
          </Link>
          <RailItem k="profile" expanded={expanded} />
        </nav>
      </aside>
      <div className="flex min-h-0 flex-col [&>*]:flex-1">{children}</div>
    </div>
  );
}

function TabItem({ k }: { k: RouteKey }) {
  const meta: RouteMetadata = routes[k];
  const pathname = usePathname();
  const allowed = useCan(meta.permission);
  if (!allowed) return null;
  const active = pathname.startsWith(meta.path);
  return (
    <Link
      href={meta.path}
      aria-current={active ? 'page' : undefined}
      className="flex flex-1 flex-col items-center justify-center gap-0.5"
    >
      <span aria-hidden className={`text-lg leading-none ${active ? '' : 'opacity-60'}`}>{GLYPH[k] ?? '·'}</span>
      <span className={`text-[11px] ${active ? 'font-semibold text-primary' : 'text-text-muted'}`}>{meta.title}</span>
    </Link>
  );
}
