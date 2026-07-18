import Link from 'next/link'
import Image from 'next/image'

const columns = [
  {
    heading: 'Ensemble',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/about' },
      { label: 'Programs', href: '/programs' },
      { label: 'Join the Ensemble', href: '/join' },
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
    heading: 'Visit',
    links: [
      { label: 'Events', href: '/events' },
      { label: 'Media', href: '/media' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Login', href: '/sign-in' },
    ],
  },
]

// Hex values here are temporary — PROMPT-2 replaces them with @sos/theme tokens.
export function Footer() {
  return (
    <footer className="mt-auto bg-burgundy-900 text-ink-200">
      <div className="max-w-5xl mx-auto px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Image src="/logo-white.png" alt="" width={35} height={40} />
            <span className="text-lg font-semibold text-white">Songs of Solomon</span>
          </div>
          <p className="text-sm leading-relaxed text-ink-400">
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
                className="text-sm text-ink-300 transition-colors hover:text-ink-50"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-6 flex flex-col items-center gap-1 text-center">
          <p className="text-xs text-ink-400">
            Songs of Solomon: An Inspirational Ensemble — Harlem, NY. Est. 2001.
          </p>
          <p className="text-xs text-ink-500">
            Founded by Bishop Chantel Renee Wright.
          </p>
        </div>
      </div>
    </footer>
  )
}
