'use client';
import { useState } from 'react';
import { View, ScrollView, Pressable } from '@sos/ui/tw';
import {
  Container, Heading, Text, FolderCard, ResourceCard, SongCard, EmptyState,
  LoadingSkeleton, IconButton, useSizeClass,
} from '@sos/ui';
import { useSession, useCan } from '../../auth/session';
import { useResourceFolders, useFolderItems, useRecentlyViewed } from '../../resources';
import { useSongs } from '../../songs';
import type { ResourceFolder, ResourceItem } from '../../resources';

const GLYPH: Record<string, string> = {
  'sheet-music': '📄', 'part-recordings': '♪', 'warm-ups': '🎤', lyrics: '📝',
  videos: '🎬', pronunciation: '🗣', notes: '🗒', handbooks: '📘', forms: '📋', schedules: '🗓',
};
const fmtSize = (b?: number) => (b ? `${(b / (1024 * 1024)).toFixed(1)} MB` : undefined);

export interface ResourcesScreenProps {
  onOpenSong?: (songId: string) => void;
  onOpenFile?: (url: string) => void;
  onOpenDocuments?: () => void;
  onUpload?: () => void;
  testSheetMusic?: readonly ResourceItem[];
}

// §11 crown jewel: cloud-drive × music-library. Regular width gets a real
// folders ▸ items two-pane (window-width keyed — §9.1/§8.2).
export function ResourcesScreen({ onOpenSong, onOpenFile, onOpenDocuments, onUpload, testSheetMusic = [] }: ResourcesScreenProps) {
  useSession();
  const canUpload = useCan('resources.upload');
  const sizeClass = useSizeClass();
  const folders = useResourceFolders();
  const songs = useSongs();
  const [openFolder, setOpenFolder] = useState<ResourceFolder | null>(null);
  const items = useFolderItems(openFolder?.id ?? '');
  const recent = useRecentlyViewed((s) => s.entries);
  const record = useRecentlyViewed((s) => s.record);

  const openItem = (item: ResourceItem) => {
    if (item.kind === 'song_ref' && item.songId) onOpenSong?.(item.songId);
    else if (item.fileUrl) onOpenFile?.(item.fileUrl);
    else if (item.url) onOpenFile?.(item.url);
  };

  const folderGrid = (
    <View className="flex-row flex-wrap gap-3">
      <View className="min-w-64 flex-1">
        <FolderCard
          name="Documents"
          itemCountLabel="Bylaws · forms · handbook"
          tint="neutral"
          onPress={onOpenDocuments}
        />
      </View>
      {(folders.data ?? []).map((f) => (
        <View key={f.id} className="min-w-64 flex-1">
          <FolderCard
            name={f.name}
            itemCountLabel={`${f.itemCount} items`}
            tint={f.folderType === 'sheet-music' || f.folderType === 'part-recordings' ? 'burgundy' : 'ember'}
            onPress={() => {
              setOpenFolder(f);
              record({ type: 'folder', id: f.id, title: f.name });
            }}
          />
        </View>
      ))}
    </View>
  );

  const itemsPane = openFolder ? (
    <View className="gap-2">
      <View className="flex-row items-center gap-2">
        {sizeClass === 'compact' ? (
          <Pressable onPress={() => setOpenFolder(null)} aria-label="Back to folders" className="px-1">
            <Text className="text-lg text-primary">‹</Text>
          </Pressable>
        ) : null}
        <Heading level={2} size="title" className="text-lg">{openFolder.name}</Heading>
      </View>
      {items.isLoading ? (
        <LoadingSkeleton variant="line" count={4} />
      ) : !items.data?.length ? (
        <Text tone="muted" variant="caption">This folder is empty.</Text>
      ) : (
        <View className="gap-2">
          {items.data.map((item) => (
            <ResourceCard
              key={item.id}
              glyph={GLYPH[openFolder.folderType ?? ''] ?? (item.kind === 'song_ref' ? '♪' : '📄')}
              title={item.title}
              metadata={[item.fileType?.toUpperCase(), fmtSize(item.sizeBytes)].filter(Boolean).join(' · ') || item.kind.replace('_', ' ')}
              onPress={() => openItem(item)}
            />
          ))}
        </View>
      )}
    </View>
  ) : (
    <View className="items-center justify-center py-12">
      <Text tone="muted" variant="caption">Choose a folder</Text>
    </View>
  );

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="wide" className="gap-5 py-6">
        <View className="flex-row items-center justify-between">
          <Heading level={1} size="display-sm">Resources</Heading>
          {canUpload ? (
            <IconButton
              aria-label="Upload"
              variant="primary"
              icon={<Text className="text-xl text-on-primary">↑</Text>}
              onPress={onUpload}
            />
          ) : null}
        </View>

        {testSheetMusic.length ? (
          <View className="gap-2">
            <Heading level={2} size="title" className="text-lg">Sheet music test</Heading>
            <View className="gap-2">
              {testSheetMusic.map((item) => (
                <ResourceCard
                  key={item.id}
                  glyph="📄"
                  title={item.title}
                  metadata={[item.fileType?.toUpperCase(), fmtSize(item.sizeBytes)].filter(Boolean).join(' · ') || 'Sheet music'}
                  onPress={() => openItem(item)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {recent.length ? (
          <View className="gap-2">
            <Text variant="label" tone="muted">Recently viewed</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
              {recent.slice(0, 8).map((r) => (
                <Pressable
                  key={`${r.type}:${r.id}`}
                  onPress={() => r.type === 'song' && onOpenSong?.(r.id)}
                  className="rounded-full bg-surface-sunken px-3 py-1.5"
                  aria-label={r.title}
                >
                  <Text variant="caption">{r.type === 'song' ? '♪ ' : ''}{r.title}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Songs live IN Resources (user design): tap one → score + music */}
        <View className="gap-2">
          <Heading level={2} size="title" className="text-lg">Songs</Heading>
          <View className="flex-row flex-wrap gap-3">
            <View className="w-40 min-[420px]:w-44">
              <SongCard
                title="Seed Chorale"
                composer="Demo score"
                metadata="SATB · follow-along"
                onPress={() => onOpenSong?.('demo')}
              />
            </View>
            {(songs.data ?? []).map((song) => (
              <View key={song.id} className="w-40 min-[420px]:w-44">
                <SongCard
                  title={song.title}
                  composer={song.composer}
                  metadata={[song.songKey, song.tempoBpm ? `${song.tempoBpm} bpm` : undefined]
                    .filter(Boolean).join(' · ') || 'Song'}
                  coverUri={song.coverUri}
                  onPress={() => onOpenSong?.(song.id)}
                />
              </View>
            ))}
          </View>
        </View>

        {folders.isLoading ? (
          <View className="gap-3">
            <LoadingSkeleton variant="card" count={2} />
          </View>
        ) : folders.isError ? (
          <EmptyState
            icon={<Text className="text-4xl">📁</Text>}
            title="Resources are unavailable"
            description={folders.error instanceof Error ? folders.error.message : undefined}
          />
        ) : !folders.data?.length ? (
          <EmptyState
            icon={<Text className="text-4xl">📁</Text>}
            title="The library is being prepared"
            description="Sheet music, recordings, and practice tracks appear here."
          />
        ) : sizeClass === 'regular' ? (
          // §9.1 list ▸ detail: independent panes, each with §8.2 discipline
          <View className="flex-row gap-6">
            <View className="max-w-content-form flex-1">{folderGrid}</View>
            <View className="flex-[1.4] rounded-card bg-surface-raised p-4">{itemsPane}</View>
          </View>
        ) : openFolder ? (
          itemsPane
        ) : (
          folderGrid
        )}
      </Container>
    </ScrollView>
  );
}
