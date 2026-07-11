import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteHeader } from '../../../components/site/SiteHeader'
import { Footer } from '../../../components'

export const metadata: Metadata = {
  title: 'Join the Ensemble — Songs of Solomon',
  description: 'Sing with Songs of Solomon: weekly rehearsals in Harlem, training in theory and sight-singing, professional performance opportunities.',
}

// Payload-fed at PROMPT-15; canon placeholder (§1.2) until then.
export default function JoinPage() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-surface">
      <SiteHeader />
      <main className="mx-auto w-full max-w-content-prose flex-1 px-6 pb-24 pt-32">
        <h1 className="font-display text-display-md text-text">Join the Ensemble</h1>
        <div className="space-y-6 pt-6 text-lg leading-8 text-text-muted">
          <p>
            Songs of Solomon welcomes singers of all ethnic and socioeconomic backgrounds.
            Members receive training in theory, sight-singing, ensemble building, and artistic
            expression — with weekly rehearsals, workshops, and professional performance
            opportunities in Harlem and beyond.
          </p>
          <p>
            No formal audition tape needed to start: register below and our team will reach
            out about the next open rehearsal and voice placement.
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
            href="/about"
            className="rounded-full border border-border-strong px-8 py-4 font-semibold text-text"
          >
            About the ensemble
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
