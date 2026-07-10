'use client';
import { useState } from 'react';
import { View, ScrollView, Pressable } from '@sos/ui/tw';
import { Container, Heading, Text, SearchBar, MemberCard, EmptyState, LoadingSkeleton } from '@sos/ui';
import { useDirectory } from '../../directory';

const SECTIONS = ['all', 'soprano', 'alto', 'tenor', 'bass'] as const;

// §14 directory — privacy enforced by RLS server-side; minors' entries never
// arrive here (client cannot override what it never receives, §6).
export function DirectoryScreen() {
  const directory = useDirectory();
  const [q, setQ] = useState('');
  const [section, setSection] = useState<(typeof SECTIONS)[number]>('all');

  const members = (directory.data ?? []).filter(
    (m) =>
      (section === 'all' || m.voicePart === section) &&
      (!q.trim() || m.displayName.toLowerCase().includes(q.trim().toLowerCase())),
  );

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="feed" className="gap-4 py-6">
        <Heading level={1} size="display-sm">Member Directory</Heading>
        <SearchBar value={q} onChangeText={setQ} placeholder="Find a member…" />
        <View className="flex-row gap-1 self-start rounded-full bg-surface-sunken p-1">
          {SECTIONS.map((s) => (
            <Pressable key={s} role="tab" aria-selected={section === s}
              onPress={() => setSection(s)}
              className={`rounded-full px-3 py-1.5 ${section === s ? 'bg-surface-raised shadow-card' : ''}`}>
              <Text variant="caption" className={section === s ? 'font-semibold text-primary' : 'text-text-muted'}>
                {s === 'all' ? 'Everyone' : s.charAt(0).toUpperCase() + s.slice(1) + 's'}
              </Text>
            </Pressable>
          ))}
        </View>
        {directory.isLoading ? (
          <LoadingSkeleton variant="line" count={6} />
        ) : directory.isError ? (
          <EmptyState icon={<Text className="text-4xl">👥</Text>} title="Directory unavailable"
            description={directory.error instanceof Error ? directory.error.message : undefined} />
        ) : !members.length ? (
          <EmptyState icon={<Text className="text-4xl">👥</Text>} title="No members match" />
        ) : (
          <View className="gap-2">
            {members.map((m) => (
              <MemberCard key={m.userId} name={m.displayName} voicePart={m.voicePart}
                privacyNote="Contact via section leader" />
            ))}
          </View>
        )}
      </Container>
    </ScrollView>
  );
}
