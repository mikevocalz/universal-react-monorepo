import type { Meta, StoryObj } from '@storybook/react-vite';
import { View } from '@sos/ui/tw';
import { SongMasthead } from './SongMasthead';
import { PartTracklist } from './PartTracklist';
import { Card, Text, Button, Heading } from '@sos/ui';
import type { SongDetail } from '../types';

const meta = { title: 'Domains/Songs/SongDetail' } satisfies Meta;
export default meta;
type Story = StoryObj;

const song: SongDetail = {
  id: '1',
  title: 'Total Praise',
  composer: 'Richard Smallwood',
  arranger: 'C. R. Wright',
  songKey: 'E♭ major',
  tempoBpm: 63,
  difficulty: 'intermediate',
  durationSeconds: 222,
  parts: [
    { id: 's', part: 'soprano', durationSeconds: 222, audioUrl: 'x' },
    { id: 'a', part: 'alto', durationSeconds: 222, audioUrl: 'x' },
    { id: 't', part: 'tenor', durationSeconds: 220, audioUrl: 'x' },
    { id: 'b', part: 'bass', durationSeconds: 221, audioUrl: 'x' },
    { id: 'f', part: 'full', durationSeconds: 222, audioUrl: 'x' },
  ],
  sheetPdfUrl: 'x',
  sheetPageCount: 8,
  lyrics: 'Lord, I will lift mine eyes to the hills…',
};

/** §8 album-page anatomy — review at tablet viewports (the §8.2 gate). */
export const AlbumPage: Story = {
  render: () => (
    <View className="mx-auto max-w-content-detail gap-6 bg-surface p-6">
      <SongMasthead song={song} />
      <View className="gap-2">
        <Heading level={2} size="title" className="text-lg">Part recordings</Heading>
        <PartTracklist parts={song.parts} memberPart="alto" onPlay={() => {}} onDownload={() => {}} />
      </View>
      <Card elevation="flat" className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-md bg-burgundy-100">
          <Text className="text-xl">📄</Text>
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-medium">Sheet music</Text>
          <Text variant="caption" tone="muted">PDF · 8 pages</Text>
        </View>
        <Button title="Open" size="sm" variant="outline" onPress={() => {}} />
      </Card>
    </View>
  ),
};
