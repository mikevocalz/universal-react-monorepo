'use client';
import { useState } from 'react';
import { useDebouncedValue } from '@tanstack/react-pacer';
import { View, ScrollView, Pressable } from '@sos/ui/tw';
import { Container, Heading, Text, SearchBar, EmptyState, LoadingSkeleton } from '@sos/ui';
import { useGlobalSearch, useRecentSearches, type SearchResult } from '../../search';

const GLYPH: Record<SearchResult['entityType'], string> = {
  song: '♪', event: '🗓', post: '💬', document: '📄',
  media_item: '🎬', announcement: '📣', member: '👤',
};

const ROUTE: Partial<Record<SearchResult['entityType'], (id: string) => string>> = {
  song: (id) => `/songs/${id}`,
  event: (id) => `/events/${id}`,
  media_item: (id) => `/media/${id}`,
};

export function SearchScreen({ onOpen }: { onOpen?: (path: string) => void }) {
  const [input, setInput] = useState('');
  // §14: debounced via TanStack Pacer — one query per 300ms of quiet
  const [query] = useDebouncedValue(input, { wait: 300 });
  const results = useGlobalSearch(query);
  const recent = useRecentSearches();

  const open = (r: SearchResult) => {
    recent.record(query);
    const to = ROUTE[r.entityType]?.(r.entityId);
    if (to) onOpen?.(to);
  };

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="feed" className="gap-4 py-6">
        <Heading level={1} size="display-sm">Search</Heading>
        <SearchBar
          value={input}
          onChangeText={setInput}
          placeholder="Songs, events, members, documents…"
        />
        {!query.trim() && recent.queries.length ? (
          <View className="gap-2">
            <Text variant="label" tone="muted">Recent</Text>
            <View className="flex-row flex-wrap gap-2">
              {recent.queries.map((q) => (
                <Pressable key={q} onPress={() => setInput(q)} aria-label={`Search ${q}`}
                  className="rounded-full bg-surface-sunken px-3 py-1.5">
                  <Text variant="caption">{q}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
        {results.isLoading && query.trim().length >= 2 ? (
          <LoadingSkeleton variant="line" count={4} />
        ) : results.isError ? (
          <EmptyState icon={<Text className="text-4xl">🔍</Text>} title="Search is unavailable"
            description={results.error instanceof Error ? results.error.message : undefined} />
        ) : results.data?.length ? (
          <View className="gap-1" role="list">
            {results.data.map((r) => (
              <Pressable
                key={`${r.entityType}:${r.entityId}`}
                role="listitem"
                onPress={() => open(r)}
                aria-label={r.title}
                className="flex-row items-center gap-3 rounded-md px-3 py-2.5 transition-colors duration-fast focus:bg-surface-sunken active:bg-surface-sunken motion-reduce:transition-none"
              >
                <Text className="text-lg">{GLYPH[r.entityType]}</Text>
                <View className="flex-1 gap-0">
                  <Text numberOfLines={1}>{r.title}</Text>
                  {r.snippet ? (
                    <Text variant="caption" tone="muted" numberOfLines={1}>{r.snippet}</Text>
                  ) : null}
                </View>
                <Text variant="caption" tone="muted">{r.entityType.replace('_', ' ')}</Text>
              </Pressable>
            ))}
          </View>
        ) : query.trim().length >= 2 && !results.isLoading ? (
          <EmptyState icon={<Text className="text-4xl">🔍</Text>} title="Nothing found"
            description="Try a song title, member name, or event." />
        ) : null}
      </Container>
    </ScrollView>
  );
}
