'use client';
import { useState } from 'react';
import { Link } from 'solito/link';
import { View } from '@sos/ui/tw';
import { Container, TextField, Button, Text, Heading, ErrorMessage } from '@sos/ui';
import { signInSchema } from '../../../auth/schemas/auth.schema';
import { signInWithMagicLink } from '../../../auth/repository/auth.repository';

// Email + magic-link sign-in (PROMPT-6). Interactive screen — local form state
// is UI state, allowed outside packages/ui presentational rules.
export function SignInScreen() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | undefined>();

  const getRedirectTo = () => {
    if (typeof window === 'undefined') return undefined;
    const next = new URLSearchParams(window.location.search).get('next');
    const target = next?.startsWith('/') && !next.startsWith('//') ? next : '/home';
    return `${window.location.origin}${target}`;
  };

  const submit = async () => {
    const parsed = signInSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setStatus('sending');
    try {
      await signInWithMagicLink(parsed.data.email, getRedirectTo());
      setStatus('sent');
    } catch (e) {
      setStatus('idle');
      setError(e instanceof Error ? e.message : 'Could not send the link — try again.');
    }
  };

  return (
    <View className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 items-center justify-center bg-surface p-6">
      <Container width="form" className="gap-5">
        <View className="items-center gap-1">
          <Heading level={1} size="display-sm">Welcome back</Heading>
          <Text tone="muted">Sign in with your choir email</Text>
        </View>
        {status === 'sent' ? (
          <Text className="text-center">
            Check your email — your sign-in link is on the way. 🎶
          </Text>
        ) : (
          <>
            <TextField
              label="Email"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <ErrorMessage message={error} />
            <Button
              fullWidth
              title="Email me a sign-in link"
              onPress={submit}
              loading={status === 'sending'}
            />
            <View className="items-center">
              <Link href="/register">
                <Text className="text-primary">Need an account? Sign up</Text>
              </Link>
            </View>
          </>
        )}
      </Container>
    </View>
  );
}
