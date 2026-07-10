import type { Metadata } from 'next'
import { SiteHeader } from '../../../components/site/SiteHeader'
import { Footer } from '../../../components'

export const metadata: Metadata = {
  title: 'About — Songs of Solomon',
  description:
    'Founded in 2001 by Bishop Chantel Renee Wright, Songs of Solomon is a Harlem-based inspirational ensemble.',
}

// Payload-fed at PROMPT-15; canon placeholder until then (§1.2 — never invented copy).
export default function AboutPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-surface">
      <SiteHeader />
      <main className="mx-auto w-full max-w-content-prose flex-1 px-6 pb-24 pt-32">
        <h1 className="font-display text-display-md text-text">About the Ensemble</h1>
        <div className="space-y-6 pt-6 text-lg leading-8 text-text-muted">
          <p>
            Songs of Solomon is committed to maintaining traditional inspirational music in an
            environment supportive of young people of all ethnic and socioeconomic backgrounds,
            serving the world community through music — to uplift, inspire, serve, educate and
            entertain.
          </p>
          <p>
            Founded in 2001 by Bishop Chantel Renee Wright, the founders met on the steps of the
            York College Auditorium on a hot August afternoon. Today the ensemble thrives in the
            Harlem community, serving members of predominantly African American and Latino descent.
          </p>
          <p>
            Bishop Wright&apos;s conviction: arts education stimulates people spiritually and
            intellectually, builds the family through commitment to a member&apos;s development,
            and gives a sense of pride and ownership to a community.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
