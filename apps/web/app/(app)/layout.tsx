import type { Metadata } from 'next';
import { SessionProvider } from '@sos/navigation';
import { AppQueryProvider } from '@sos/app';
import { MemberNav } from '../../components/app-shell/MemberNav';

// Member surfaces — never indexed (§1.1).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <SessionProvider>
      <AppQueryProvider>
        <MemberNav />
        {children}
      </AppQueryProvider>
    </SessionProvider>
  );
}
