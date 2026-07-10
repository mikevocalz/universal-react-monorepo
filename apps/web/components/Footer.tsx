import Link from 'next/link'
import Image from 'next/image'

const columns = [
  {
    heading: 'Ensemble',
    links: [
      { label: 'About', href: '/' },
      { label: 'History', href: '/' },
      { label: 'Leadership', href: '/' },
      { label: 'Join the Ensemble', href: '/' },
    ],
  },
  {
    heading: 'Community',
    links: [
      { label: 'Instagram', href: 'https://www.instagram.com/sosinspires/' },
      { label: 'Facebook', href: 'https://www.facebook.com/sosinspires' },
      { label: 'Twitter / X', href: 'https://x.com/sosinspires' },
      { label: 'NYC-ARTS', href: 'https://www.nyc-arts.org/organizations/songs-of-solomon-an-inspirational-ensemble/' },
      { label: 'Harlem One Stop', href: 'https://www.harlemonestop.com/organization/693/songs-of-solomon-inspirational-ensemble' },
    ],
  },
  {
    heading: 'Members',
    links: [
      { label: 'Open App', href: '/home' },
      { label: 'Events', href: '/home' },
      { label: 'Resources', href: '/home' },
    ],
  },
]

// Hex values here are temporary — PROMPT-2 replaces them with @sos/theme tokens.
export function Footer() {
  return (
    <footer className="mt-auto bg-burgundy-900 text-neutral-200">
      <div className="max-w-5xl mx-auto px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Image src="/logo.svg" alt="" width={40} height={40} />
            <span className="text-lg font-semibold text-white">Songs of Solomon</span>
          </div>
          <p className="text-sm leading-relaxed text-neutral-400">
            An inspirational ensemble rooted in Harlem since 2001 — to uplift,
            inspire, serve, educate and entertain.
          </p>
        </div>

        {columns.map((col) => (
          <nav key={col.heading} className="flex flex-col gap-3" aria-label={col.heading}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-accent">
              {col.heading}
            </h2>
            {col.links.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}
                className="text-sm text-neutral-300 transition-colors hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-6 flex flex-col items-center gap-1 text-center">
          <p className="text-xs text-neutral-400">
            Songs of Solomon: An Inspirational Ensemble — Harlem, NY. Est. 2001.
          </p>
          <p className="text-xs text-neutral-500">
            Founded by Bishop Chantel Renee Wright.
          </p>
        </div>
      </div>
    </footer>
  )
}
