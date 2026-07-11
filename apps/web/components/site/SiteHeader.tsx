'use client';
/** §8.1 header hysteresis: enter at 64px, exit at 16px — no flicker band;
 *  blur/alpha/border animate over ~400ms. Glass = backdrop-blur everywhere
 *  (Chromium displacement variant deferred — documented deviation). */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { trackCta } from './track';

const ENTER_Y = 64;
const EXIT_Y = 16;

export function SiteHeader() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    let current = false;
    const onScroll = () => {
      const y = window.scrollY;
      if (!current && y > ENTER_Y) { current = true; setSolid(true); }
      else if (current && y < EXIT_Y) { current = false; setSolid(false); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-[400ms] motion-reduce:transition-none ${
        solid
          ? 'border-b border-ink-800/40 bg-burgundy-950/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-content-wide items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-3 font-semibold text-ink-50">
          <Image src="/logo-white.png" alt="Songs of Solomon" width={56} height={64} priority className="h-16 w-auto" />
          Songs of Solomon
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/about" className="text-ink-200 transition-colors hover:text-ink-50">About</Link>
          <Link
            href="/home"
            onClick={() => trackCta('open-app', 'header')}
            className="rounded-full bg-accent/90 px-4 py-2 font-medium text-on-accent transition-opacity hover:opacity-90"
          >
            Open App
          </Link>
        </nav>
      </div>
    </header>
  );
}
