'use client';
import { useEffect } from 'react';
import { View, ScrollView } from '@sos/ui/tw';
import { Details, Summary } from '@sos/ui/primitives';
import { Container, Card, Heading, Text, EmptyState, LoadingSkeleton, Button } from '@sos/ui';
import { useSession } from '../../auth/session';
import { useSongDetail, SongMasthead, PartTracklist } from '../../songs';
import { useRecentlyViewed } from '../../resources';
import { recordDownload } from '../../downloads';
import { startDownload, useDownloads } from '../../offline';
import { getSupabase } from '../../auth/repository/client';
import { playbackService } from '../../player';
import type { SongPart } from '../../songs';

// §8 song brief — "treat every song like an album page." The crown jewel.
export function SongDetailScreen({ songId, onOpenPdf }: { songId: string; onOpenPdf?: (url: string) => void }) {
  const session = useSession();
  const song = useSongDetail(songId);
  const downloaded = useDownloads((st) => st.entries);
  const record = useRecentlyViewed((s) => s.record);

  useEffect(() => {
    if (song.data) record({ type: 'song', id: song.data.id, title: song.data.title });
  }, [song.data, record]);

  if (song.isLoading) {
    return (
      <Container width="detail" className="min-h-screen gap-4 py-8">
        <LoadingSkeleton variant="card" />
        <LoadingSkeleton variant="line" count={4} />
      </Container>
    );
  }
  if (song.isError || !song.data) {
    return (
      <Container width="detail" className="min-h-screen py-12">
        <EmptyState
          icon={<Text className="text-4xl">♪</Text>}
          title={song.isError ? 'Could not load this song' : 'Song not found'}
          description={song.error instanceof Error ? song.error.message : undefined}
        />
      </Container>
    );
  }
  const s = song.data;

  const play = (part: SongPart) => {
    if (!part.audioUrl) return;
    const queue = s.parts
      .filter((p) => p.audioUrl)
      .map((p) => ({
        id: p.id,
        title: s.title,
        subtitle: `${p.part.charAt(0).toUpperCase()}${p.part.slice(1)} part`,
        uri: p.audioUrl!,
        coverUri: s.coverUri,
        durationSeconds: p.durationSeconds,
      }));
    playbackService.playQueue(queue, Math.max(0, queue.findIndex((q) => q.id === part.id)));
  };

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="detail" className="gap-6 py-8">
        <SongMasthead song={s} />

        {s.parts.length ? (
          <View className="gap-2">
            <Heading level={2} size="title" className="text-lg">Part recordings</Heading>
            <PartTracklist
              parts={s.parts}
              memberPart={session.voicePart}
              downloadedIds={new Set(Object.values(downloaded).filter((d) => d.status === 'done').map((d) => d.entityId))}
              onPlay={play}
              onDownload={(p) => {
                void recordDownload(getSupabase(), 'song_part', p.id).catch(() => undefined);
                void startDownload(
                  {
                    key: `song_part:${p.id}`,
                    entityType: 'song_part',
                    entityId: p.id,
                    title: `${s.title} — ${p.part}`,
                  },
                  // §6: a FRESH signed URL per download = membership re-validation
                  async () => {
                    const detail = await song.refetch();
                    const url = detail.data?.parts.find((x) => x.id === p.id)?.audioUrl;
                    if (!url) throw new Error('Access revoked or unavailable');
                    return url;
                  },
                );
              }}
            />
          </View>
        ) : (
          <Text tone="muted" variant="caption" className="text-center">
            Part recordings arrive when your director uploads them.
          </Text>
        )}

        {s.sheetPdfUrl ? (
          <Card elevation="flat" className="flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-md bg-burgundy-100">
              <Text className="text-xl">📄</Text>
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="font-medium">Sheet music</Text>
              <Text variant="caption" tone="muted">
                PDF{s.sheetPageCount ? ` · ${s.sheetPageCount} pages` : ''}
              </Text>
            </View>
            <Button title="Open" size="sm" variant="outline" onPress={() => onOpenPdf?.(s.sheetPdfUrl!)} />
          </Card>
        ) : null}

        {s.lyrics ? (
          <Details className="rounded-card border border-border bg-surface-raised p-4">
            <Summary className="font-semibold">Lyrics</Summary>
            <View className="max-w-content-prose pt-3">
              <Text tone="muted" className="leading-7">{s.lyrics}</Text>
            </View>
          </Details>
        ) : null}
        {s.historyNotes ? (
          <Details className="rounded-card border border-border bg-surface-raised p-4">
            <Summary className="font-semibold">About this piece</Summary>
            <View className="max-w-content-prose pt-3">
              <Text tone="muted" className="leading-7">{s.historyNotes}</Text>
            </View>
          </Details>
        ) : null}
      </Container>
    </ScrollView>
  );
}
