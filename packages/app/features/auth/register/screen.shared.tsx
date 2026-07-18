'use client';
import { useState } from 'react';
import { Link } from 'solito/link';
import { View, ScrollView } from '@sos/ui/tw';
import {
  Container, TextField, Button, Text, Heading, ErrorMessage, Checkbox, Select,
} from '@sos/ui';
import { registrationSchema, isMinor } from '../../../auth/schemas/auth.schema';
import { registerWithEmail } from '../../../auth/repository/auth.repository';

// Registration (PROMPT-6): DOB captured up front; under-18 branches into the
// §6 guardian-contact + consent + media-release fields.
export function RegisterScreen() {
  const [form, setForm] = useState({
    email: '', displayName: '', dob: '',
    guardianName: '', guardianEmail: '', consent: false, mediaRelease: false,
  });
  const [voicePart, setVoicePart] = useState<string | undefined>();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | undefined>();
  const set = (k: keyof typeof form) => (v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const minor = form.dob.length === 10 && isMinor(form.dob);

  const getRedirectTo = () => {
    if (typeof window === 'undefined') return undefined;
    const next = new URLSearchParams(window.location.search).get('next');
    const target = next?.startsWith('/') && !next.startsWith('//') ? next : '/home';
    return `${window.location.origin}${target}`;
  };

  const submit = async () => {
    const input = {
      email: form.email,
      displayName: form.displayName,
      dob: form.dob,
      voicePart: voicePart as never,
      guardian: minor
        ? {
            fullName: form.guardianName,
            email: form.guardianEmail,
            consentOnFile: form.consent as true,
            mediaRelease: form.mediaRelease,
          }
        : undefined,
    };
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
      setError(e instanceof Error ? e.message : 'Registration failed — try again.');
    }
  };

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="form" className="gap-4 py-8">
        <View className="items-center gap-1">
          <Heading level={1} size="display-sm">Create member account</Heading>
          <Text tone="muted" className="text-center">
            Account access is for current and former SOS members.
          </Text>
        </View>
        {status === 'sent' ? (
          <Text className="text-center">Check your email to confirm your registration. 🎶</Text>
        ) : (
          <>
            <TextField label="Full name" value={form.displayName} onChangeText={set('displayName') as never} />
            <TextField
              label="Email" placeholder="you@example.com" autoCapitalize="none"
              keyboardType="email-address" value={form.email} onChangeText={set('email') as never}
            />
            <TextField
              label="Date of birth" placeholder="YYYY-MM-DD"
              hint="Members under 18 add a parent or guardian below."
              value={form.dob} onChangeText={set('dob') as never}
            />
            <Select label="Voice part (if known)" value={voicePart} onValueChange={setVoicePart}>
              <option value="">Not sure yet</option>
              <option value="soprano">Soprano</option>
              <option value="alto">Alto</option>
              <option value="tenor">Tenor</option>
              <option value="bass">Bass</option>
            </Select>
            {minor ? (
              <View className="gap-4 rounded-card bg-surface-sunken p-4">
                <Text variant="label" tone="muted">Parent / guardian (required under 18)</Text>
                <TextField label="Guardian name" value={form.guardianName} onChangeText={set('guardianName') as never} />
                <TextField
                  label="Guardian email" autoCapitalize="none" keyboardType="email-address"
                  value={form.guardianEmail} onChangeText={set('guardianEmail') as never}
                />
                <Checkbox
                  checked={form.consent} onChange={set('consent') as never}
                  label="Guardian consent is on file"
                />
                <Checkbox
                  checked={form.mediaRelease} onChange={set('mediaRelease') as never}
                  label="Media release: may appear in public photos/video"
                />
              </View>
            ) : null}
            <ErrorMessage message={error} />
            <Button fullWidth title="Register" onPress={submit} loading={status === 'sending'} />
            <View className="items-center">
              <Link href="/sign-in">
                <Text className="text-primary">Already have an account? Login</Text>
              </Link>
            </View>
          </>
        )}
      </Container>
    </ScrollView>
  );
}
