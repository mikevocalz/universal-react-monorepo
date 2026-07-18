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

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Events', href: '/events' },
  { label: 'Programs', href: '/programs' },
  { label: 'Media', href: '/media' },
  { label: 'Contact Us', href: '/contact' },
];

export function SiteHeader({ solid: forceSolid = false }: { solid?: boolean }) {
  const [scrolledSolid, setScrolledSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const solid = forceSolid || scrolledSolid;

  useEffect(() => {
    if (forceSolid) return undefined;
    let current = false;
    const onScroll = () => {
      const y = window.scrollY;
      if (!current && y > ENTER_Y) { current = true; setScrolledSolid(true); }
      else if (current && y < EXIT_Y) { current = false; setScrolledSolid(false); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [forceSolid]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-400 motion-reduce:transition-none ${
        solid || menuOpen
          ? 'border-b border-ink-800/40 bg-burgundy-950/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-content-wide items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          transitionTypes={['site-navigation']}
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-3 font-semibold text-ink-50"
        >
          <Image
            src="/logo-white.png"
            alt="Songs of Solomon"
            width={56}
            height={64}
            priority
          />
          <span className="hidden text-sm sm:inline lg:text-base">Songs of Solomon</span>
        </Link>
        <nav className="hidden items-center gap-4 whitespace-nowrap text-sm lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              transitionTypes={['site-navigation']}
              className="text-ink-200 transition-colors hover:text-ink-50"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/sign-in"
            onClick={() => trackCta('login', 'header')}
            className="rounded-full bg-accent/90 px-4 py-2 font-medium text-on-accent transition-opacity hover:opacity-90"
          >
            Login
          </Link>
        </nav>
        <button
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="site-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 flex-col items-end justify-center gap-1.5 lg:hidden"
        >
          <span className={`h-0.5 rounded-full bg-ink-50 transition-all duration-base ${menuOpen ? 'w-7 translate-y-2 rotate-45' : 'w-7'}`} />
          <span className={`h-0.5 rounded-full bg-ink-50 transition-opacity duration-base ${menuOpen ? 'w-7 opacity-0' : 'w-5'}`} />
          <span className={`h-0.5 rounded-full bg-ink-50 transition-all duration-base ${menuOpen ? 'w-7 -translate-y-2 -rotate-45' : 'w-6'}`} />
        </button>
      </div>
      <div
        id="site-mobile-menu"
        className={`lg:hidden ${menuOpen ? 'block' : 'hidden'}`}
      >
        <nav className="mx-auto grid max-w-content-wide gap-1 px-4 pb-5 pt-2 text-base">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              transitionTypes={['site-navigation']}
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-3 py-3 font-medium text-ink-100 transition-colors hover:bg-ink-50/10"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/sign-in"
            onClick={() => {
              setMenuOpen(false);
              trackCta('login', 'mobile-header');
            }}
            className="mt-2 rounded-full bg-accent px-5 py-3 text-center font-semibold text-on-accent"
          >
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}
