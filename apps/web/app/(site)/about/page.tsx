import type { Metadata } from 'next';
import { ImageGallery } from '../../../components/site/ImageGallery';
import { PublicHero, PublicPage } from '../../../components/site/PublicPage';

const choirImages = [
  {
    src: '/images/sos/stage-wide.jpg',
    alt: 'Songs of Solomon performing on a concert stage',
    title: 'In performance',
  },
  {
    src: '/images/choir-portrait.jpg',
    alt: 'Songs of Solomon choir in formal concert attire',
    title: 'A legacy in harmony',
  },
  {
    src: '/images/choir-ensemble.jpg',
    alt: 'Songs of Solomon choir gathered with Bishop Chantel Renee Wright',
    title: 'One ensemble, many voices',
  },
];

const bishopImages = Array.from({ length: 7 }, (_, index) => ({
  src: `/images/bishop/bishop-${index + 1}.jpg`,
  alt: `Bishop Chantel Renee Wright portrait ${index + 1}`,
  title: 'Bishop Chantel Renee Wright',
  description: `Portrait ${index + 1} of 7`,
}));

export const metadata: Metadata = {
  title: 'About Us — Songs of Solomon',
  description:
    'Choir history, mission, vision, and Bishop Chantel Renee Wright biography for Songs of Solomon: An Inspirational Ensemble.',
};

export default function AboutPage() {
  return (
    <PublicPage>
      <PublicHero
        eyebrow="About Us"
        title="A Harlem choir built for music, service, and formation."
        imageSrc="/images/sos/formal-portrait.jpg"
        imageAlt="Songs of Solomon choir gathered for a formal portrait"
        imagePosition="center 38%"
      >
        <p>
          Songs of Solomon: An Inspirational Ensemble preserves traditional inspirational music
          while creating a disciplined, welcoming environment for young people and adult members
          across cultures, backgrounds, and musical experience.
        </p>
      </PublicHero>

      <section className="min-h-screen bg-ink-50 py-24 text-ink-950">
        <div className="mx-auto grid max-w-content-wide gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
              Choir
            </p>
            <h2 className="mt-5 font-display text-display-lg leading-tight">The ensemble</h2>
            <ImageGallery images={choirImages} label="Songs of Solomon choir photographs" className="mt-8" />
          </div>
          <div className="space-y-7 text-lg leading-8 text-ink-700">
            <p>
              Songs of Solomon: An Inspirational Ensemble was founded in 2001 by veteran conductor
              Bishop Chantel Renee Wright to serve the global community through music. The ensemble
              is rooted in the belief that arts education nurtures children spiritually and
              intellectually while strengthening families through youth development.
            </p>
            <p>
              In 2003, the organization transitioned from Queens to Harlem, presenting its debut
              concert at Aaron Davis Hall with Twinkie Clark, Lorraine Stancil, and Melonie Daniels.
              SOS draws membership from across the Tri-State area and intentionally creates a safe,
              empowering environment where young people can thrive.
            </p>
            <p>
              In 2014, the Songs of Solomon Choral Union was established to serve young people
              nationwide who seek to share the Good News through gospel music. As an approved vendor
              with the New York City Department of Education, SOS provides direct student services
              and professional development for public schools.
            </p>
            <p>
              The SHACK 2.0 remains a vital resource within the Rangel Housing Community, offering
              after-school programming in martial arts, culinary arts, drumline, and cosmetology.
              Its partnership with the Department of Youth and Community Development has contributed
              to a transformative cultural shift within the community.
            </p>
            <p>
              The ensemble has appeared at the Well-Being Summit in Bilbao and the Hearth Summit in
              Ljubljana, and has performed alongside Earth, Wind &amp; Fire, Carole King, Elton John,
              and Aretha Franklin. SOS also participates in Carnegie Hall&apos;s Creative Learning
              Project, Musical Connections, and Count Me In initiatives.
            </p>
            <p>
              SOS continues community outreach with Carnegie Hall and the New York City Department
              of Juvenile Justice. It has recorded <em>Variations of the War Cry</em>, toured across
              the United States, Africa, Bermuda, Canada, Italy, and Spain, and serves in churches,
              corporations, and premier performance venues.
            </p>
          </div>
        </div>
      </section>

      <section className="min-h-screen bg-surface py-24 text-text">
        <div className="mx-auto grid max-w-content-wide gap-8 px-6 md:grid-cols-2">
          <article className="border-l border-burgundy-700 pl-8">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
              Mission
            </p>
            <h2 className="mt-5 font-display text-display-md">Why we sing</h2>
            <p className="mt-6 text-lg leading-8 text-text-muted">
              To serve the world community through music: uplifting, inspiring, serving,
              educating, and entertaining while maintaining the integrity of inspirational music.
            </p>
          </article>
          <article className="border-l border-ember-500 pl-8">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
              Vision
            </p>
            <h2 className="mt-5 font-display text-display-md">What we are building</h2>
            <p className="mt-6 text-lg leading-8 text-text-muted">
              A literate, expressive music community where singers develop skill, confidence,
              discipline, pride, and a lasting sense of belonging.
            </p>
          </article>
        </div>
      </section>

      <section className="min-h-screen bg-burgundy-950 py-24 text-ink-50">
        <div className="mx-auto grid max-w-content-wide gap-12 px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <ImageGallery
            images={bishopImages}
            label="Bishop Chantel Renee Wright portraits"
            className="lg:mt-[7.25rem]"
            aspect="portrait"
          />

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-300">
              Founder and director
            </p>
            <h2 className="mt-5 font-display text-display-lg leading-tight">
              Bishop Chantel Renee Wright
            </h2>
            <div className="mt-6 space-y-6 text-lg leading-8 text-ink-200">
              <p>
                Bishop Dr. Chantel R. Wright is an internationally celebrated choir director,
                educator, and the visionary founder of Reach Covenant Ministries International,
                formerly Pneuma Ministries International. A native of Chicago, she began her career
                as an award-winning choral conductor and earned a BA in Music Education from
                VanderCook College of Music.
              </p>
              <p>
                Her professional career began in Atlanta, where she served on the music staff of
                Ebenezer Baptist Church and as an educator in DeKalb County Public Schools. In New
                York, she became Director of the Girls Choir of Harlem, Minister of Music at
                Macedonia Baptist Church, and Artistic Director of the Queens Symphony Orchestra
                Youth Gospel Choir.
              </p>
              <p>
                Bishop Wright established Songs of Solomon to showcase her unique vision. The
                ensemble has appeared on major television networks, won the Pathmark Gospel Choir
                Competitions and McDonald&apos;s Gospelfest, performed at the U.S. Tennis Open, and
                collaborated with artists including Kelly Clarkson, Fantasia Barrino, Elton John,
                Jessye Norman, and Earth, Wind &amp; Fire.
              </p>
              <p>
                Deeply committed to the spiritual, intellectual, and artistic growth of young
                people, she established the Songs of Solomon Academy for the Arts. The Academy has
                maintained partnerships with Professional Performing Arts School, Brooklyn School of
                Music and Theater, West Prep Academy, and the Harlem School of the Arts.
              </p>
              <p>
                Bishop Wright has been sought out as a choral clinician nationally and
                internationally, including for the Harare International Festival of the Arts, the
                Roma Gospel Festival, the Ithaca Gospel Music Festival, the Fede Gospel Festival,
                and the Coro Gospel Festival. She holds a PhD in Theology and serves as a New York
                State Chaplain.
              </p>
              <p>
                As a licensed and ordained Bishop within the Kingdom Life Apostolic Movement, she
                established Pneuma Ministries International, now Reach Covenant Ministries
                International. She is also Choral Union President of the Thomas Dorsey National
                Convention of Gospel Choirs and Choruses.
              </p>
            </div>
          </div>
        </div>
      </section>
    </PublicPage>
  );
}
