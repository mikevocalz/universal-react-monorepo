import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SessionProvider } from '@sos/navigation';
import { AppQueryProvider } from '@sos/app';
import { MemberNav } from '../../components/app-shell/MemberNav';
import { PlayerDock } from '../../components/app-shell/PlayerDock';

// Member surfaces — never indexed (§1.1).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <SessionProvider>
      <AppQueryProvider>
        {/* usePathname is a dynamic client hook — Suspense keeps the shell instant (16.3) */}
        <Suspense fallback={<div className="h-14 border-b border-border bg-surface-raised" />}>
          <MemberNav />
        </Suspense>
        {/* full-height rule: children stretch even against RNW's flex-grow:0 */}
        <div className="flex min-h-0 flex-1 flex-col [&>*]:flex-1">{children}</div>
        <PlayerDock />
      </AppQueryProvider>
    </SessionProvider>
  );
}
