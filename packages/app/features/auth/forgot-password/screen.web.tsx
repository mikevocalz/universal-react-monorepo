'use client';
import { FormEvent, useState } from 'react';
import { Link } from 'solito/link';
import { resetPasswordRequestSchema } from '../../../auth/schemas/auth.schema';
import { sendPasswordResetEmail } from '../../../auth/repository/auth.repository';

function getResetRedirectTo() {
  if (typeof window === 'undefined') return undefined;
  return `${window.location.origin}/reset-password`;
}

export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | undefined>();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = resetPasswordRequestSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setStatus('sending');
    try {
      await sendPasswordResetEmail(parsed.data.email, getResetRedirectTo());
      setStatus('sent');
    } catch (e) {
      setStatus('idle');
      setError(e instanceof Error ? e.message : 'Could not send reset email. Try again.');
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-burgundy-950 text-ink-50">
      <img src="/images/sos/auditorium-wide.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-85" />
      <div className="absolute inset-0 bg-gradient-to-r from-burgundy-950/78 via-burgundy-950/42 to-ink-950/18" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-burgundy-950/70 to-transparent" />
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

        <section className="grid flex-1 items-center gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(360px,440px)] lg:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-ember-400">Password reset</p>
            <h1 className="mt-4 font-display text-display-sm leading-none text-ink-50 sm:text-display-md">
              Reset your password
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-200">
              We will email you a secure link to choose a new password.
            </p>
          </div>

          <form onSubmit={submit} className="rounded-sheet border border-ink-50/12 bg-ink-50 p-6 text-ink-950 shadow-overlay sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-burgundy-700">Forgot password</p>
              <h2 className="mt-2 font-display text-3xl text-burgundy-950">Enter your email</h2>
            </div>
            {status === 'sent' ? (
              <div className="rounded-md border border-ember-300 bg-ember-100 p-4 text-sm font-medium text-burgundy-950">
                If that email has an account, a reset link is on the way.
              </div>
            ) : (
              <div className="grid gap-4">
                <label className="grid gap-2 text-sm font-semibold text-ink-800">
                  Email
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.currentTarget.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="h-12 rounded-md border border-ink-300 bg-white px-4 text-base text-ink-950 outline-none transition-colors placeholder:text-ink-400 focus:border-burgundy-700 focus:ring-2 focus:ring-ember-300"
                  />
                </label>
                {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}
                <button type="submit" disabled={status === 'sending'} className="h-12 rounded-full bg-accent px-5 text-base font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-65">
                  {status === 'sending' ? 'Sending...' : 'Send reset link'}
                </button>
              </div>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
