'use client';
/**
 * §8.1 landing — GSAP + ScrollTrigger live HERE only. Motion maps to scroll
 * progress (scrub), never duration-on-enter; one pinned moment max, zero CLS
 * (pin uses pinSpacing to reserve height); parallax is subtle; reduced motion
 * gets the complete static page (gsap.matchMedia gate — nothing hidden).
 * GSAP loads in an effect, keeping it off the critical path.
 */
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { trackCta } from './track';

const CANON = {
  mission:
    'Serving the world community through music — to uplift, inspire, serve, educate and entertain.',
  origin:
    'The founders met on the steps of the York College Auditorium on a hot August afternoon in 2001. Today the ensemble thrives in the heart of Harlem, led by Bishop Chantel Renee Wright.',
  repertoire:
    'Gospel, spirituals, anthems, and classical choral music — with training in theory, sight-singing, ensemble building, and artistic expression.',
  credentials:
    'Performances with Ashford & Simpson, Elton John, Kelly Clarkson, Fantasia Barrino, and Ruben Studdard. Tours of major U.S. cities. Metropolitan-area competition wins.',
  academy:
    'Growing the next generation through the Songs of Solomon Academy of the Arts — arts education that builds pride, family, and community.',
  testimony: 'The lives of our members have been transformed because they were here.',
};

export function Landing() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(root);
        // story beats: progress-mapped reveals
        for (const beat of q('[data-beat]')) {
          gsap.fromTo(beat,
            { opacity: 0, y: 48 },
            {
              opacity: 1, y: 0, ease: 'none',
              scrollTrigger: { trigger: beat, start: 'top 85%', end: 'top 55%', scrub: true },
            });
        }
        // subtle parallax on the hero glyph (background layer)
        gsap.to(q('[data-parallax]'), {
          yPercent: 18, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: '40% top', scrub: true },
        });
        // ONE pinned moment: the testimony line holds while the quote settles
        gsap.fromTo(q('[data-testimony-line]'),
          { opacity: 0.2 },
          {
            opacity: 1, ease: 'none',
            scrollTrigger: {
              trigger: q('[data-testimony]')[0]!,
              start: 'top top', end: '+=60%',
              pin: true, pinSpacing: true, scrub: true,
            },
          });
      });
      cleanup = () => mm.revert();
    })();
    return () => cleanup?.();
  }, []);

  return (
    <div ref={root}>
      {/* HERO — poster-first; the performance video swaps in via CMS (PROMPT-15) */}
      <section className="relative flex min-h-[92vh] items-center justify-center overflow-hidden bg-burgundy-900">
        <div
          data-parallax
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="select-none font-display text-[38vw] leading-none text-burgundy-800">♪</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-burgundy-950/90 to-transparent" />
        <div className="relative z-10 mx-auto flex max-w-content-detail flex-col items-center gap-6 px-6 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-ember-400">
            Harlem · Est. 2001
          </p>
          <h1 className="font-display text-display-xl text-ink-50">Songs of Solomon</h1>
          <p className="max-w-xl text-lg leading-relaxed text-ink-200">{CANON.mission}</p>
          <Link
            href="/register"
            onClick={() => trackCta('join', 'hero')}
            className="rounded-full bg-accent px-8 py-4 text-lg font-semibold text-on-accent transition-transform duration-base hover:scale-[1.03] motion-reduce:transition-none"
          >
            Join the Ensemble
          </Link>
        </div>
      </section>

      {/* STORY BEATS */}
      <section data-beat className="mx-auto max-w-content-prose px-6 py-24 text-center">
        <h2 className="font-display text-display-md text-text">Begun on the steps</h2>
        <p className="pt-4 text-lg leading-8 text-text-muted">{CANON.origin}</p>
      </section>

      <section data-beat className="bg-surface-sunken py-24">
        <div className="mx-auto max-w-content-prose px-6 text-center">
          <h2 className="font-display text-display-md text-text">The tradition, kept alive</h2>
          <p className="pt-4 text-lg leading-8 text-text-muted">{CANON.repertoire}</p>
        </div>
      </section>

      <section data-beat className="mx-auto max-w-content-prose px-6 py-24 text-center">
        <h2 className="font-display text-display-md text-text">A stage shared with legends</h2>
        <p className="pt-4 text-lg leading-8 text-text-muted">{CANON.credentials}</p>
      </section>

      {/* THE pinned testimony moment */}
      <section data-testimony className="flex min-h-screen items-center bg-burgundy-900">
        <blockquote
          data-testimony-line
          className="mx-auto max-w-content-detail px-6 text-center font-display text-display-lg leading-tight text-ink-50"
        >
          “{CANON.testimony}”
        </blockquote>
      </section>

      <section data-beat className="mx-auto max-w-content-prose px-6 py-24 text-center">
        <h2 className="font-display text-display-md text-text">The Academy of the Arts</h2>
        <p className="pt-4 text-lg leading-8 text-text-muted">{CANON.academy}</p>
      </section>

      {/* FINAL CTA BAND — the one place two CTAs share a band (§8.1) */}
      <section className="bg-burgundy-950 py-24">
        <div className="mx-auto flex max-w-content-detail flex-col items-center gap-6 px-6 text-center">
          <h2 className="font-display text-display-md text-ink-50">Sing with us</h2>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              onClick={() => trackCta('join', 'final-band')}
              className="rounded-full bg-accent px-8 py-4 font-semibold text-on-accent transition-transform duration-base hover:scale-[1.03] motion-reduce:transition-none"
            >
              Join the Ensemble
            </Link>
            <Link
              href="/about"
              onClick={() => trackCta('support', 'final-band')}
              className="rounded-full border border-ink-500 px-8 py-4 font-semibold text-ink-100 transition-colors duration-base hover:border-ink-200 motion-reduce:transition-none"
            >
              Support Songs of Solomon
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
