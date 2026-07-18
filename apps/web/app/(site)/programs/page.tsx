import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PublicHero, PublicPage } from '../../../components/site/PublicPage';

const programs = [
  {
    title: 'Inspirational Ensemble',
    body: 'The core choir experience: gospel, spirituals, anthems, classical choral literature, rehearsals, and public performances.',
  },
  {
    title: 'Songs of Solomon Academy of the Arts',
    body: 'Training for young artists through music literacy, ensemble practice, sight-singing, confidence, and artistic expression.',
  },
  {
    title: 'Workshops and residencies',
    body: 'Custom music education and inspirational music workshops for schools, churches, arts partners, and community institutions.',
  },
  {
    title: 'Community performance partnerships',
    body: 'Concerts and appearances that bring inspirational music into civic, cultural, educational, and faith-centered spaces.',
  },
];

export const metadata: Metadata = {
  title: 'Programs — Songs of Solomon',
  description:
    'Choir, academy, workshops, and community performance programs from Songs of Solomon: An Inspirational Ensemble.',
};

export default function ProgramsPage() {
  return (
    <PublicPage>
      <PublicHero
        eyebrow="Programs"
        title="Music programs rooted in excellence and belonging."
        imageSrc="/images/sos/academy-group.jpg"
        imageAlt="Young people gathered through Songs of Solomon programming"
        imagePosition="center 42%"
      >
        <p>
          Songs of Solomon combines performance, education, and community formation through
          programs that develop singers and serve audiences.
        </p>
      </PublicHero>

      <section className="min-h-screen bg-ink-50 py-24 text-ink-950">
        <div className="mx-auto max-w-content-wide px-6">
          <div className="grid gap-px overflow-hidden rounded-sheet border border-burgundy-900/10 bg-border md:grid-cols-2">
            {programs.map((program) => (
              <article key={program.title} className="min-h-80 bg-white p-8">
                <h2 className="font-display text-display-sm leading-tight text-ink-950">
                  {program.title}
                </h2>
                <p className="mt-5 text-lg leading-8 text-ink-700">{program.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="min-h-screen bg-burgundy-950 py-24 text-ink-50">
        <div className="mx-auto grid max-w-content-wide gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <div className="relative mb-8 aspect-[4/3] overflow-hidden rounded-sheet bg-ink-950 shadow-overlay">
              <Image
                src="/images/sos/outdoor-workshop.jpg"
                alt="Songs of Solomon outdoor community workshop"
                fill
                sizes="(min-width: 1024px) 36vw, 100vw"
                className="object-cover"
              />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-300">
              Bring a program to your community
            </p>
            <h2 className="mt-5 font-display text-display-lg leading-tight">
              Concerts, training, and workshops can be shaped around the room.
            </h2>
          </div>
          <div className="space-y-6 text-lg leading-8 text-ink-200">
            <p>
              Use the contact form to request performance availability, workshop topics,
              educational partnerships, or a program conversation with the ensemble team.
            </p>
            <Link
              href="/contact"
              className="inline-flex rounded-full bg-accent px-8 py-4 font-semibold text-on-accent"
            >
              Start a program inquiry
            </Link>
          </div>
        </div>
      </section>
    </PublicPage>
  );
}
