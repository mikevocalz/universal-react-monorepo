'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { routes, TAB_ORDER, useCan, type RouteKey, type RouteMetadata } from '@sos/navigation';

function NavLink({ routeKey }: { routeKey: RouteKey }) {
  const meta: RouteMetadata = routes[routeKey];
  const pathname = usePathname();
  const allowed = useCan(meta.permission);
  if (!allowed) return null;
  const active = pathname.startsWith(meta.path);
  return (
    <Link
      href={meta.path}
      aria-current={active ? 'page' : undefined}
      className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
        active ? 'bg-surface-sunken font-medium text-primary' : 'text-text-muted hover:text-text'
      }`}
    >
      {meta.title}
    </Link>
  );
}

// §9 web shell: semantic responsive nav driven by the same metadata registry.
export function MemberNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface-raised/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-content-wide items-center justify-between px-4 sm:px-6">
        <Link href="/home" className="flex items-center gap-2 font-semibold text-text">
          <Image src="/logo.svg" alt="" width={28} height={28} />
          SOS Inspires
        </Link>
        <nav aria-label="Member" className="flex items-center gap-1">
          {TAB_ORDER.filter((k) => k !== 'create').map((k) => (
            <NavLink key={k} routeKey={k} />
          ))}
        </nav>
      </div>
    </header>
  );
}
