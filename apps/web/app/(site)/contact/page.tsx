import type { Metadata } from 'next';
import { PublicHero, PublicPage } from '../../../components/site/PublicPage';

const contactRows = [
  ['Address', '318 West 139th Street, 3rd Floor, New York, NY 10030'],
  ['Location', 'Harlem, New York'],
  ['Phone', '(646) 791-8276'],
  ['Email', 'Use the form below for public inquiries'],
  ['Fax', 'Available upon request'],
];

export const metadata: Metadata = {
  title: 'Contact Us — Songs of Solomon',
  description:
    'Contact Songs of Solomon: An Inspirational Ensemble for performances, programs, media, and membership inquiries.',
};

export default function ContactPage() {
  return (
    <PublicPage>
      <PublicHero
        eyebrow="Contact Us"
        title="Reach the ensemble. Start the right conversation."
        imageSrc="/images/sos/community-courtyard.jpg"
        imageAlt="Songs of Solomon community gathering in Harlem"
        imagePosition="center 40%"
      >
        <p>
          Use this page for booking, programs, media, membership, and general public inquiries.
          Member-only questions should use the app once signed in.
        </p>
      </PublicHero>

      <section className="min-h-screen bg-ink-50 py-24 text-ink-950">
        <div className="mx-auto grid max-w-content-wide gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="rounded-sheet bg-burgundy-950 p-6 text-ink-50 shadow-overlay sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-300">
              Contact information
            </p>
            <div className="mt-8 divide-y divide-ink-50/12">
              {contactRows.map(([label, value]) => (
                <div key={label} className="py-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-400">
                    {label}
                  </p>
                  <p className="mt-2 text-lg leading-7 text-ink-50">{value}</p>
                </div>
              ))}
            </div>
          </aside>

          <form className="rounded-sheet border border-border bg-white p-6 shadow-card sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-burgundy-700">
              Inquiry form
            </p>
            <div className="mt-8 grid gap-5">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-ink-800">Name</span>
                <input className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink-950" name="name" />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-ink-800">Email</span>
                <input className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink-950" name="email" type="email" />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-ink-800">Phone</span>
                <input className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink-950" name="phone" type="tel" />
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-ink-800">Inquiry type</span>
                <select className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink-950" name="type">
                  <option>Booking / performance</option>
                  <option>Programs / workshops</option>
                  <option>Membership</option>
                  <option>Media</option>
                  <option>General inquiry</option>
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-ink-800">Message</span>
                <textarea
                  className="min-h-40 w-full rounded-md border border-border bg-surface px-4 py-3 text-ink-950"
                  name="message"
                />
              </label>
              <button
                type="button"
                className="justify-self-start rounded-full bg-accent px-8 py-4 font-semibold text-on-accent"
              >
                Send inquiry
              </button>
            </div>
          </form>
        </div>
      </section>
    </PublicPage>
  );
}
