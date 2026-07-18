import { ViewTransition, type ReactNode } from 'react';
import Image from 'next/image';
import { Footer } from '../Footer';
import { SiteHeader } from './SiteHeader';

export function PublicPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <SiteHeader solid />
      <ViewTransition
        enter={{ 'site-navigation': 'site-page', default: 'none' }}
        exit={{ 'site-navigation': 'site-page', default: 'none' }}
        default="none"
      >
        <main className="min-h-screen flex-1 pt-16">{children}</main>
      </ViewTransition>
      <Footer />
    </div>
  );
}

export function PublicHero({
  eyebrow,
  title,
  imageSrc,
  imageAlt,
  imagePosition = 'center',
  children,
}: {
  eyebrow: string;
  title: string;
  imageSrc?: string;
  imageAlt?: string;
  imagePosition?: string;
  children: ReactNode;
}) {
  return (
    <section className="relative min-h-screen overflow-hidden bg-burgundy-950 text-ink-50">
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={imageAlt ?? ''}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.62]"
          style={{ objectPosition: imagePosition }}
        />
      ) : null}
      <div className="absolute inset-0 bg-linear-to-t from-burgundy-950 via-burgundy-950/72 to-ink-950/28" />
      <div className="relative mx-auto flex min-h-screen max-w-content-wide flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-32">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-ember-300">{eyebrow}</p>
        <h1 className="mt-5 max-w-4xl font-display text-display-md leading-tight sm:text-display-lg lg:text-display-xl">{title}</h1>
        <div className="mt-6 max-w-2xl text-lg leading-8 text-ink-200">{children}</div>
      </div>
    </section>
  );
}
