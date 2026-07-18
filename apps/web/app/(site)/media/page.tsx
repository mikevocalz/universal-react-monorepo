import type { Metadata } from 'next';
import { MediaArchive } from '../../../components/site/MediaArchive';
import { PublicHero, PublicPage } from '../../../components/site/PublicPage';

const imageSets = [
  {
    title: 'Concert photography',
    description: 'The ensemble in performance, carrying the sound into the room.',
    src: '/images/gallery/stage-wide.jpg',
    alt: 'Songs of Solomon performing on stage',
  },
  {
    title: 'Concert hall',
    description: 'A wide view of the choir and orchestra inside the auditorium.',
    src: '/images/gallery/auditorium-wide.jpg',
    alt: 'Songs of Solomon performing in a concert hall',
  },
  {
    title: 'Formal portrait',
    description: 'The choir gathered in concert attire for a group portrait.',
    src: '/images/gallery/formal-portrait.jpg',
    alt: 'Songs of Solomon choir gathered for a formal group portrait',
  },
  {
    title: 'Rehearsal room',
    description: 'Members together between preparation, learning, and performance.',
    src: '/images/gallery/rehearsal-room.jpg',
    alt: 'Songs of Solomon members gathered in rehearsal',
  },
  {
    title: 'Blue stage',
    description: 'A live performance moment with the ensemble in full voice.',
    src: '/images/gallery/blue-stage-ensemble.jpg',
    alt: 'Songs of Solomon performing under blue stage lights',
  },
  {
    title: 'HEARTH Summit',
    description: 'A featured stage appearance connecting music, presence, and witness.',
    src: '/images/gallery/hearth-stage.jpg',
    alt: 'Songs of Solomon appearing on the HEARTH Summit stage',
  },
  {
    title: 'Community direction',
    description: 'Bishop Chantel Wright leading singers and young people outdoors.',
    src: '/images/gallery/community-director.jpg',
    alt: 'Bishop Chantel Wright leading a community gathering',
  },
  {
    title: 'Community gathering',
    description: 'A neighborhood program rooted in music, fellowship, and service.',
    src: '/images/gallery/community-gathering.jpg',
    alt: 'Songs of Solomon community members gathered outdoors',
  },
  {
    title: 'Academy program',
    description: 'Young people and volunteers building confidence through shared activity.',
    src: '/images/gallery/academy-food-program.jpg',
    alt: 'Songs of Solomon community arts program with young people',
  },
  {
    title: 'Courtyard performance',
    description: 'A public-facing community moment with singers and neighbors together.',
    src: '/images/gallery/courtyard-performance.jpg',
    alt: 'Songs of Solomon courtyard community performance',
  },
  {
    title: 'Travel choir',
    description: 'The ensemble gathered during an appearance away from home.',
    src: '/images/gallery/travel-choir.jpg',
    alt: 'Songs of Solomon members gathered while traveling',
  },
  {
    title: 'Cultural programming',
    description: 'Arts education and heritage moments around a shared table.',
    src: '/images/gallery/heritage-table.jpg',
    alt: 'Songs of Solomon cultural arts programming around a table',
  },
];

const videos: { src: string; title: string }[] = [];

export const metadata: Metadata = {
  title: 'Media — Songs of Solomon',
  description:
    'Images, video links, and media highlights for Songs of Solomon: An Inspirational Ensemble.',
};

export default function MediaPage() {
  return (
    <PublicPage>
      <PublicHero
        eyebrow="Media"
        title="Images, video, and the sound of the ensemble in motion."
        imageSrc="/images/sos/blue-stage-ensemble.jpg"
        imageAlt="Songs of Solomon performing under blue stage lights"
        imagePosition="center 44%"
      >
        <p>
          A public media archive can hold concert photography, rehearsal moments, YouTube
          performances, interviews, and press features.
        </p>
      </PublicHero>

      <section className="min-h-screen bg-ink-50 py-24 text-ink-950">
        <div className="mx-auto max-w-content-wide px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
            Archive
          </p>
          <h2 className="mt-5 max-w-3xl font-display text-display-lg leading-tight">
            Photography and video from the choir, the room, and the work.
          </h2>
          <MediaArchive images={imageSets} videos={videos} />
        </div>
      </section>
    </PublicPage>
  );
}
