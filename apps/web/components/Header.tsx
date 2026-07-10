import Link from 'next/link'
import Image from 'next/image'

// Sticky on every page; §8.1 adds the blur/alpha hysteresis transition at the landing pass.
export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200/70 bg-white/85 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 text-lg font-semibold text-neutral-900">
          <Image src="/logo.svg" alt="Songs of Solomon" width={34} height={34} priority />
          Songs of Solomon
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          <Link
            href="/home"
            className="rounded-full bg-primary px-4 py-2 font-medium text-white transition-opacity hover:opacity-90"
          >
            Open App
          </Link>
        </nav>
      </div>
    </header>
  )
}
