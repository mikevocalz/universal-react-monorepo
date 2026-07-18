import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PublicHero, PublicPage } from '../../../components/site/PublicPage';

export const metadata: Metadata = {
  title: 'Join the Ensemble — Songs of Solomon',
  description:
    'Sing with Songs of Solomon: weekly rehearsals in Harlem, training in theory and sight-singing, and performance opportunities.',
};

export default function JoinPage() {
  return (
    <PublicPage>
      <PublicHero
        eyebrow="Join the Ensemble"
        title="Bring your voice into the room."
        imageSrc="/images/sos/rehearsal-room.jpg"
        imageAlt="Songs of Solomon singers gathered in rehearsal"
        imagePosition="center 36%"
      >
        <p>
          Songs of Solomon welcomes singers of all ethnic and socioeconomic backgrounds.
          Members receive training in theory, sight-singing, ensemble building, and artistic
          expression.
        </p>
      </PublicHero>

      <section className="min-h-screen bg-ink-50 py-24 text-ink-950">
        <div className="mx-auto grid max-w-content-wide gap-12 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="relative aspect-[4/5] overflow-hidden rounded-sheet bg-burgundy-950 shadow-card">
            <Image
              src="/images/sos/concert-finale.jpg"
              alt="Songs of Solomon singers on stage during a concert finale"
              fill
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="font-display text-display-md">Start with an open rehearsal.</h2>
            <div className="space-y-6 pt-6 text-lg leading-8 text-ink-700">
              <p>
                Weekly rehearsals, workshops, and performance preparation help members grow as
                singers and ensemble citizens.
              </p>
              <p>
                No formal audition tape is needed to start. Register your interest and the team
                can follow up about the next open rehearsal and voice placement.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 pt-10">
              <Link
                href="/register"
                className="rounded-full bg-accent px-8 py-4 font-semibold text-on-accent transition-transform duration-base hover:scale-[1.03] motion-reduce:transition-none"
              >
                Register your interest
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-burgundy-800 bg-white px-8 py-4 font-semibold text-burgundy-950 transition-colors hover:bg-burgundy-950 hover:text-ink-50"
              >
                Ask a question
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPage>
  );
}
