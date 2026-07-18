import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ImageGallery } from '../../../components/site/ImageGallery';
import { PublicHero, PublicPage } from '../../../components/site/PublicPage';

const eventTypes = [
  {
    title: 'Public performances',
    body: 'Concerts, community appearances, worship arts invitations, and seasonal programs.',
  },
  {
    title: 'Open rehearsals',
    body: 'Prospective singers can experience the ensemble culture, section work, and musical expectations.',
  },
  {
    title: 'Workshops and training',
    body: 'Theory, sight-singing, vocal development, ensemble discipline, and performance preparation.',
  },
];

const seasonNotes = [
  'Harlem community performances',
  'Seasonal inspirational concerts',
  'Collaborative appearances with partner artists and institutions',
  'Member rehearsals and preparation calls',
];

const pastEventFlyers = [
  'SOS & DYCD Summer Program',
  'SOS & DYCD Teen Showcase',
  "SOS & LA Children's Orchestra",
  'SOS Auditions',
  'SOS Earth Day Performance',
  'SOS Gospel Fest',
  'SOS March 9 Concert',
  'SOS March 9 Event',
  "SOS Mother's Day Performance",
  'SOS Ordination',
  'SOS Stevie Wonder Performance',
  'SOS Tent Revival',
  'SOS Tree Lighting Performance',
  'SOS Ugly Sweater Luncheon',
  'SOS White House Prayer Day',
  'SOS Young Adult Conference',
].map((title, index) => ({
  src: `/images/flyers/flyer-${index + 1}.${index < 2 ? 'png' : 'jpg'}`,
  alt: `${title} event flyer`,
  title,
  description: 'Past event',
}));

export const metadata: Metadata = {
  title: 'Events — Songs of Solomon',
  description:
    'Public performances, rehearsals, workshops, and event inquiries for Songs of Solomon: An Inspirational Ensemble.',
};

export default function EventsPage() {
  return (
    <PublicPage>
      <PublicHero
        eyebrow="Events"
        title="Performances and gatherings with purpose."
        imageSrc="/images/sos/stage-wide.jpg"
        imageAlt="Songs of Solomon performing on stage"
        imagePosition="center 45%"
      >
        <p>
          Songs of Solomon events are built around preparation, community, and the shared
          experience of inspirational music. Public event listings can be connected to the
          member event system as the calendar is published.
        </p>
      </PublicHero>

      <section className="min-h-screen bg-ink-50 py-24 text-ink-950">
        <div className="mx-auto grid max-w-content-wide gap-12 px-6 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-sheet bg-burgundy-950 p-8 text-ink-50 shadow-overlay">
            <div className="relative mb-8 aspect-16/10 overflow-hidden rounded-card bg-ink-950">
              <Image
                src="/images/sos/theater-stage.jpg"
                alt="Songs of Solomon performing in a theater"
                fill
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-300">
              Featured
            </p>
            <h2 className="mt-5 font-display text-display-md leading-tight">
              Upcoming public calendar
            </h2>
            <p className="mt-6 text-lg leading-8 text-ink-200">
              Publish the next confirmed concert, community appearance, or open rehearsal here
              with date, time, venue, ticketing, and accessibility details.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/contact"
                className="rounded-full bg-accent px-6 py-3 font-semibold text-on-accent"
              >
                Book the choir
              </Link>
              <Link
                href="/join"
                className="rounded-full border border-ink-500 px-6 py-3 font-semibold text-ink-100"
              >
                Attend rehearsal
              </Link>
            </div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {eventTypes.map((item) => (
              <article key={item.title} className="py-8">
                <h3 className="font-display text-3xl text-text">{item.title}</h3>
                <p className="mt-3 text-lg leading-8 text-text-muted">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-burgundy-950 py-24 text-ink-50">
        <div className="mx-auto max-w-content-wide px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-300">
            Past events
          </p>
          <h2 className="mt-5 max-w-3xl font-display text-display-lg leading-tight">
            A record of the moments we have shared.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-200">
            Browse flyers from previous concerts, community programs, and special events.
          </p>
          <ImageGallery images={pastEventFlyers} label="Songs of Solomon past-event flyers" className="mt-10" />
          <Link
            href="/images/flyers/flyer-17.pdf"
            target="_blank"
            rel="noopener"
            className="mt-8 inline-flex rounded-full border border-ink-50/35 px-6 py-3 font-semibold text-ink-50 transition-colors hover:bg-ink-50/10"
          >
            View archived event flyer (PDF)
          </Link>
        </div>
      </section>

      <section className="min-h-screen bg-surface py-24 text-text">
        <div className="mx-auto max-w-content-wide px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
            Planning details
          </p>
          <h2 className="mt-5 max-w-3xl font-display text-display-lg leading-tight">
            A clear event page should answer the practical questions first.
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {seasonNotes.map((note) => (
              <div key={note} className="border-l border-burgundy-700 bg-surface-raised p-6 shadow-card">
                <p className="text-lg font-semibold text-text">{note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicPage>
  );
}
