'use client';
import { FormEvent, useState } from 'react';
import { Link } from 'solito/link';
import { registrationSchema, isMinor } from '../../../auth/schemas/auth.schema';
import { registerWithEmail } from '../../../auth/repository/auth.repository';

function getRedirectTo() {
  if (typeof window === 'undefined') return undefined;
  const next = new URLSearchParams(window.location.search).get('next');
  const target = next?.startsWith('/') && !next.startsWith('//') ? next : '/home';
  return `${window.location.origin}${target}`;
}

export function RegisterScreen() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    dob: '',
    guardianName: '',
    guardianEmail: '',
    consent: false,
    mediaRelease: false,
  });
  const [voicePart, setVoicePart] = useState<string>('');
  const [memberType, setMemberType] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | undefined>();

  const minor = form.dob.length === 10 && isMinor(form.dob);

  const set = (key: keyof typeof form) => (value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = {
      email: form.email,
      password: form.password,
      firstName: form.firstName,
      lastName: form.lastName,
      memberType: memberType || undefined,
      dob: form.dob,
      voicePart: voicePart || undefined,
      guardian: minor
        ? {
            fullName: form.guardianName,
            email: form.guardianEmail,
            consentOnFile: form.consent,
            mediaRelease: form.mediaRelease,
          }
        : undefined,
    };
    if (form.password !== form.confirmPassword) {
      setError('Passwords must match');
      return;
    }
    if (!memberType) {
      setError('Select a member type');
      return;
    }
    const parsed = registrationSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setStatus('sending');
    try {
      await registerWithEmail(parsed.data, getRedirectTo());
      setStatus('sent');
    } catch (e) {
      setStatus('idle');
      setError(e instanceof Error ? e.message : 'Registration failed. Try again.');
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-burgundy-950 text-ink-50">
      <img
        src="/images/sos/formal-portrait.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-82"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-burgundy-950/80 via-burgundy-950/44 to-ink-950/20" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-burgundy-950/72 to-transparent" />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-content-wide flex-col px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3">
              <img src="/logo-white.png" alt="Songs of Solomon" className="h-12 w-auto" />
              <span className="text-sm font-semibold sm:text-base">Songs of Solomon</span>
            </div>
          </Link>
          <Link href="/sign-in">
            <span className="rounded-full border border-ink-50/25 px-4 py-2 text-sm font-semibold text-ink-50 transition-colors hover:bg-ink-50/10">
              Login
            </span>
          </Link>
        </div>

        <section className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,520px)]">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-400">
              Member account access
            </p>
            <h1 className="mt-4 font-display text-display-sm leading-none text-ink-50 sm:text-display-md">
              For current and former members
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-200">
              Create your account if you are an active member, alumn, staff member, or musician connected to Songs of Solomon.
            </p>
          </div>

          <form
            onSubmit={submit}
            className="rounded-sheet border border-ink-50/12 bg-ink-50 p-6 text-ink-950 shadow-overlay sm:p-8"
          >
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-burgundy-700">
                Register
              </p>
              <h2 className="mt-2 font-display text-3xl text-burgundy-950">Create your account</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Account access is confirmed against existing SOS membership records.
              </p>
            </div>

            {status === 'sent' ? (
              <div className="rounded-md border border-ember-300 bg-ember-100 p-4 text-sm font-medium text-burgundy-950">
                Check your email to confirm your registration.
              </div>
            ) : (
              <div className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    First name
                    <input
                      value={form.firstName}
                      onChange={(event) => set('firstName')(event.currentTarget.value)}
                      autoComplete="given-name"
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors placeholder:text-ink-400 focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    Last name
                    <input
                      value={form.lastName}
                      onChange={(event) => set('lastName')(event.currentTarget.value)}
                      autoComplete="family-name"
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors placeholder:text-ink-400 focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    Email
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) => set('email')(event.currentTarget.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors placeholder:text-ink-400 focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    Member type
                    <select
                      value={memberType}
                      onChange={(event) => setMemberType(event.currentTarget.value)}
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    >
                      <option value="">Select type</option>
                      <option value="active_member">Active member</option>
                      <option value="alumn">Alumn</option>
                      <option value="staff">Staff</option>
                      <option value="musician">Musician</option>
                    </select>
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    Password
                    <input
                      type="password"
                      value={form.password}
                      onChange={(event) => set('password')(event.currentTarget.value)}
                      autoComplete="new-password"
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors placeholder:text-ink-400 focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    Confirm password
                    <input
                      type="password"
                      value={form.confirmPassword}
                      onChange={(event) => set('confirmPassword')(event.currentTarget.value)}
                      autoComplete="new-password"
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors placeholder:text-ink-400 focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    Date of birth
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(event) => set('dob')(event.currentTarget.value)}
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-semibold text-ink-800">
                    Voice part
                    <select
                      value={voicePart}
                      onChange={(event) => setVoicePart(event.currentTarget.value)}
                      className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                    >
                      <option value="">Not sure yet</option>
                      <option value="soprano">Soprano</option>
                      <option value="alto">Alto</option>
                      <option value="tenor">Tenor</option>
                      <option value="bass">Bass</option>
                    </select>
                  </label>
                </div>

                {minor ? (
                  <div className="grid gap-4 rounded-md border border-burgundy-200 bg-burgundy-100/70 p-4">
                    <p className="text-sm font-semibold text-burgundy-950">
                      Parent or guardian required for members under 18
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="grid gap-2 text-sm font-semibold text-ink-800">
                        Guardian name
                        <input
                          value={form.guardianName}
                          onChange={(event) => set('guardianName')(event.currentTarget.value)}
                          className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                        />
                      </label>
                      <label className="grid gap-2 text-sm font-semibold text-ink-800">
                        Guardian email
                        <input
                          type="email"
                          value={form.guardianEmail}
                          onChange={(event) => set('guardianEmail')(event.currentTarget.value)}
                          className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                        />
                      </label>
                    </div>
                    <label className="flex gap-3 text-sm font-medium text-ink-800">
                      <input
                        type="checkbox"
                        checked={form.consent}
                        onChange={(event) => set('consent')(event.currentTarget.checked)}
                        className="mt-1 h-4 w-4 accent-[var(--color-accent)]"
                      />
                      Guardian consent is on file
                    </label>
                    <label className="flex gap-3 text-sm font-medium text-ink-800">
                      <input
                        type="checkbox"
                        checked={form.mediaRelease}
                        onChange={(event) => set('mediaRelease')(event.currentTarget.checked)}
                        className="mt-1 h-4 w-4 accent-[var(--color-accent)]"
                      />
                      Media release: may appear in public photos/video
                    </label>
                  </div>
                ) : null}

                {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="h-12 rounded-full bg-accent px-5 text-base font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {status === 'sending' ? 'Sending...' : 'Register'}
                </button>
                <p className="text-center text-sm text-ink-600">
                  Already have an account?{' '}
                  <Link href="/sign-in">
                    <span className="font-semibold text-burgundy-800 underline decoration-ember-400 underline-offset-4">
                      Login
                    </span>
                  </Link>
                </p>
              </div>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
