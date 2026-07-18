'use client';
/**
 * §8.1 landing — GSAP + ScrollTrigger live HERE only. Motion maps to scroll
 * progress (scrub), never duration-on-enter; one pinned moment max, zero CLS
 * (pin uses pinSpacing to reserve height); parallax is subtle; reduced motion
 * gets the complete static page (gsap.matchMedia gate — nothing hidden).
 * GSAP loads in an effect, keeping it off the critical path.
 */
import { useEffect, useRef } from 'react';
import Image from 'next/image';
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

const VOICE_PARTS = [
  { part: 'Soprano', cue: 'melody', width: '92%', color: 'bg-ember-400' },
  { part: 'Alto', cue: 'inner warmth', width: '78%', color: 'bg-burgundy-400' },
  { part: 'Tenor', cue: 'motion', width: '86%', color: 'bg-ink-200' },
  { part: 'Bass', cue: 'foundation', width: '70%', color: 'bg-burgundy-700' },
];

const REHEARSAL_SYSTEM = [
  ['Part focus', 'SATB practice tracks and section-specific cues'],
  ['Follow the score', 'Measure position, bookmarks, and conductor notes'],
  ['Prepare together', 'Events, RSVP, announcements, and shared resources'],
];

const CREDENTIALS = [
  'Ashford & Simpson',
  'Elton John',
  'Kelly Clarkson',
  'Fantasia Barrino',
  'Ruben Studdard',
];

const CHOIR_CAROUSEL = [
  {
    src: '/images/sos/stage-wide.jpg',
    alt: 'Songs of Solomon performing on a concert stage',
    caption: 'The ensemble in performance',
  },
  {
    src: '/images/choir-portrait.jpg',
    alt: 'Songs of Solomon choir in formal concert attire',
    caption: 'A legacy in harmony',
  },
  {
    src: '/images/choir-ensemble.jpg',
    alt: 'Songs of Solomon choir gathered with Bishop Chantel Renee Wright',
    caption: 'One ensemble, many voices',
  },
  {
    src: '/images/sos/formal-portrait.jpg',
    alt: 'Songs of Solomon choir posed for a formal group portrait',
    caption: 'Discipline, warmth, and formation',
  },
];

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

        for (const beat of q('[data-beat]')) {
          gsap.fromTo(
            beat,
            { autoAlpha: 0, y: 42 },
            {
              autoAlpha: 1,
              y: 0,
              ease: 'none',
              scrollTrigger: { trigger: beat, start: 'top 84%', end: 'top 58%', scrub: true },
            },
          );
        }

        gsap.fromTo(
          q('[data-score-line]'),
          { autoAlpha: 0.25, scaleX: 0.28 },
          {
            autoAlpha: 1,
            scaleX: 1,
            transformOrigin: 'left center',
            ease: 'none',
            stagger: 0.06,
            scrollTrigger: {
              trigger: q('[data-voices]')[0]!,
              start: 'top 74%',
              end: 'bottom 48%',
              scrub: 0.5,
            },
          },
        );

        gsap.fromTo(
          q('[data-rehearsal-row]'),
          { autoAlpha: 0.2, x: -36 },
          {
            autoAlpha: 1,
            x: 0,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: {
              trigger: q('[data-rehearsal]')[0]!,
              start: 'top 76%',
              end: 'center 46%',
              scrub: 0.5,
            },
          },
        );

        gsap.fromTo(
          q('[data-credential]'),
          { autoAlpha: 0.22, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            ease: 'none',
            stagger: 0.07,
            scrollTrigger: {
              trigger: q('[data-credentials]')[0]!,
              start: 'top 74%',
              end: 'bottom 52%',
              scrub: true,
            },
          },
        );

        // subtle parallax on the hero glyph (background layer)
        gsap.to(q('[data-parallax]'), {
          yPercent: 18,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: '40% top', scrub: true },
        });

        // ONE pinned moment: the testimony line holds while the quote settles
        gsap.fromTo(
          q('[data-testimony-line]'),
          { opacity: 0.2 },
          {
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: q('[data-testimony]')[0]!,
              start: 'top top',
              end: '+=60%',
              pin: true,
              pinSpacing: true,
              scrub: true,
            },
          },
        );
      });
      cleanup = () => mm.revert();
    })();
    return () => cleanup?.();
  }, []);

  return (
    <div ref={root}>
      {/* HERO — poster-first; the performance video swaps in via CMS (PROMPT-15) */}
      <section className="relative flex min-h-[92vh] items-center justify-center overflow-hidden bg-burgundy-900">
        <div data-parallax className="absolute inset-0">
          <Image
            src="/images/sos/auditorium-wide.jpg"
            alt="Songs of Solomon performing in a concert hall"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-72"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950 via-burgundy-950/58 to-ink-950/20" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-burgundy-950/90 to-transparent" />
        <div className="relative z-10 mx-auto flex max-w-content-detail flex-col items-center gap-6 px-4 text-center sm:px-6">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-ember-400">
            Harlem · Est. 2001
          </p>
          <h1 className="font-display text-display-md text-ink-50 sm:text-display-lg lg:text-display-xl">Songs of Solomon</h1>
          <p className="max-w-xl text-lg leading-relaxed text-ink-200">{CANON.mission}</p>
          <Link
            href="/join"
            onClick={() => trackCta('join', 'hero')}
            className="rounded-full bg-accent px-8 py-4 text-lg font-semibold text-on-accent transition-transform duration-base hover:scale-[1.03] motion-reduce:transition-none"
          >
            Join the Ensemble
          </Link>
        </div>
      </section>

      <section className="bg-ink-50 py-12 text-ink-950 sm:py-16">
        <div className="mx-auto max-w-content-wide px-4 sm:px-6">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
                The ensemble
              </p>
              <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Faces of the music</h2>
            </div>
            <Link
              href="/media"
              className="hidden text-sm font-semibold uppercase tracking-[0.2em] text-burgundy-700 sm:block"
            >
              View media
            </Link>
          </div>
          <div
            aria-label="Songs of Solomon choir photographs"
            className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 [scrollbar-width:thin]"
          >
            {CHOIR_CAROUSEL.map((image) => (
              <figure
                key={image.src}
                className="relative min-w-[85%] snap-start overflow-hidden rounded-sheet bg-burgundy-950 sm:min-w-[62%] lg:min-w-[48%]"
              >
                <div className="relative aspect-[3/2]">
                  <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 48vw, 85vw" className="object-cover" />
                </div>
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/90 to-transparent px-6 pb-5 pt-16 font-display text-3xl text-ink-50">
                  {image.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink-50 py-24 text-ink-950 sm:py-32">
        <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-burgundy-500/50 to-transparent" />
        <div className="mx-auto grid max-w-content-wide gap-12 px-4 sm:px-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <div data-beat className="lg:sticky lg:top-28">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
              Program note
            </p>
            <h2 className="mt-5 font-display text-display-md leading-tight sm:text-display-lg">
              Begun on the steps. Carried by the breath.
            </h2>
            <div className="relative mt-8 aspect-[4/5] overflow-hidden rounded-sheet bg-burgundy-950 shadow-card">
              <Image
                src="/images/sos/rehearsal-room.jpg"
                alt="Songs of Solomon members gathered in rehearsal"
                fill
                sizes="(min-width: 1024px) 32vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div data-beat className="relative border-l border-burgundy-900/20 pl-8 sm:pl-12">
            <div aria-hidden className="absolute left-0 top-2 h-4 w-4 -translate-x-1/2 rounded-full bg-ember-500" />
            <p className="max-w-3xl text-xl leading-9 text-ink-800 sm:text-3xl sm:leading-[1.45]">
              {CANON.origin}
            </p>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-ink-600">
              The visual language should feel like a concert program in motion:
              disciplined, warm, human, and built around the music rather than the interface.
            </p>
          </div>
        </div>
      </section>

      <section
        data-voices
        className="relative overflow-hidden bg-burgundy-950 py-24 text-ink-50 sm:py-32"
      >
        <Image
          src="/images/sos/blue-stage-ensemble.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-24"
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(26_7_11_/_0.96),rgb(26_7_11_/_0.72),rgb(16_12_10_/_0.88))]" />
        <div className="relative mx-auto grid max-w-content-wide gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div data-beat>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-300">
              Voices Become One
            </p>
            <h2 className="mt-5 font-display text-display-md leading-tight sm:text-display-lg">
              The harmony is the centerpiece.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-8 text-ink-200">{CANON.repertoire}</p>
          </div>

          <div className="relative py-8">
            <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-ink-50/15" />
            <div className="space-y-8">
              {VOICE_PARTS.map((voice) => (
                <div key={voice.part} className="grid gap-3 sm:grid-cols-[6.5rem_1fr] sm:items-center sm:gap-4">
                  <div>
                    <p className="font-display text-2xl leading-none text-ink-50">{voice.part}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.22em] text-ink-400">{voice.cue}</p>
                  </div>
                  <div className="relative h-10">
                    <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-ink-50/20" />
                    <div
                      data-score-line
                      className={`absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-full ${voice.color}`}
                      style={{ width: voice.width }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-10 border-t border-ink-50/10 pt-5 text-sm uppercase tracking-[0.24em] text-ink-300">
              Soprano · Alto · Tenor · Bass
            </p>
          </div>
        </div>
      </section>

      <section data-rehearsal className="bg-surface py-24 text-text sm:py-32">
        <div className="mx-auto grid max-w-content-wide gap-12 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div data-beat>
            <div className="relative mb-8 aspect-[16/10] overflow-hidden rounded-sheet bg-burgundy-950 shadow-card">
              <Image
                src="/images/sos/academy-group.jpg"
                alt="Young people gathered through Songs of Solomon community programming"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
              Member rehearsal support
            </p>
            <h2 className="mt-5 font-display text-display-md leading-tight sm:text-display-lg">
              Everything members need to prepare with confidence.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-text-muted">
              Scores, recordings, notes, and rehearsal details stay organized so every singer
              can arrive ready to serve the music.
            </p>
          </div>

          <div className="border-y border-border">
            {REHEARSAL_SYSTEM.map(([label, body], index) => (
              <div
                key={label}
                data-rehearsal-row
                className="grid gap-3 border-b border-border py-6 last:border-b-0 sm:grid-cols-[9rem_1fr]"
              >
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-burgundy-700">
                  {String(index + 1).padStart(2, '0')} · {label}
                </p>
                <p className="text-lg leading-8 text-text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        data-credentials
        className="relative overflow-hidden bg-ink-950 py-24 text-ink-50 sm:py-32"
      >
        <div aria-hidden className="absolute inset-x-0 top-16 text-center font-display text-[24vw] leading-none text-ink-900/45">
          SOS
        </div>
        <div className="relative mx-auto max-w-content-wide px-4 sm:px-6">
          <div data-beat className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-300">
              Performance history
            </p>
            <h2 className="mt-5 font-display text-display-md leading-tight sm:text-display-lg">
              A stage shared with legends.
            </h2>
            <p className="mt-6 text-lg leading-8 text-ink-300">{CANON.credentials}</p>
          </div>

          <div className="mt-14 divide-y divide-ink-50/12 border-y border-ink-50/12">
            {CREDENTIALS.map((name) => (
              <div
                key={name}
                data-credential
                className="flex flex-wrap items-baseline justify-between gap-4 py-6"
              >
                <p className="font-display text-3xl leading-tight text-ink-50 sm:text-5xl">{name}</p>
                <p className="text-sm uppercase tracking-[0.24em] text-ink-400">Collaborative stage</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* THE pinned testimony moment */}
      <section data-testimony className="relative flex min-h-screen items-center overflow-hidden bg-burgundy-900">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(232_118_30_/_0.24),transparent_42%)]" />
        <blockquote
          data-testimony-line
          className="relative mx-auto max-w-content-detail px-4 text-center font-display text-display-md leading-tight text-ink-50 sm:px-6 sm:text-display-lg"
        >
          “{CANON.testimony}”
        </blockquote>
      </section>

      <section className="bg-ink-50 py-24 text-ink-950 sm:py-32">
        <div className="mx-auto grid max-w-content-wide gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div data-beat>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
              Academy of the Arts
            </p>
            <h2 className="mt-5 font-display text-display-md leading-tight sm:text-display-lg">
              Training the next generation.
            </h2>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-sheet bg-burgundy-950 shadow-card">
              <Image
                src="/images/sos/heritage-table.jpg"
                alt="Songs of Solomon community arts programming around a shared table"
                fill
                sizes="(min-width: 1024px) 34vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div data-beat className="border-l border-burgundy-900/20 pl-8 sm:pl-12">
            <p className="text-xl leading-9 text-ink-800 sm:text-2xl sm:leading-10">{CANON.academy}</p>
            <div className="mt-10 grid gap-4 text-sm font-semibold uppercase tracking-[0.2em] text-burgundy-700 sm:grid-cols-2">
              <p>Theory</p>
              <p>Sight-singing</p>
              <p>Ensemble building</p>
              <p>Artistic expression</p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA BAND — the one place two CTAs share a band (§8.1) */}
      <section className="bg-burgundy-950 py-24">
        <div className="mx-auto flex max-w-content-detail flex-col items-center gap-6 px-6 text-center">
          <h2 className="font-display text-display-md text-ink-50">Sing with us</h2>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/join"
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
