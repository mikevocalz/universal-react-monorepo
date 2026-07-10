import { Header, Footer } from '../../components'

// Placeholder shell — the §8.1 scroll-narrative landing ships in PROMPT-16.
// Copy derives from the §1.2 canon; never invent generic choir copy.
export default function Home() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-surface">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
        <h1 className="font-display text-4xl font-semibold text-text">
          Songs of Solomon
        </h1>
        <p className="max-w-xl text-lg text-text-muted">
          An inspirational ensemble rooted in Harlem since 2001 — serving the world
          community through music, to uplift, inspire, serve, educate and entertain.
        </p>
      </main>
      <Footer />
    </div>
  )
}
