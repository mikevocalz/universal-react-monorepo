import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SessionProvider } from '@sos/navigation';
import { AppQueryProvider } from '@sos/app';
import { AppShell } from '../../components/app-shell/AppShell';
import { PlayerDock } from '../../components/app-shell/PlayerDock';

// Member surfaces — never indexed (§1.1).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <SessionProvider>
      <AppQueryProvider>
        {/* usePathname is a dynamic client hook — Suspense keeps shells instant (16.3) */}
        <Suspense fallback={<div className="min-h-screen" />}>
          <AppShell>{children}</AppShell>
        </Suspense>
        <PlayerDock />
      </AppQueryProvider>
    </SessionProvider>
  );
}
