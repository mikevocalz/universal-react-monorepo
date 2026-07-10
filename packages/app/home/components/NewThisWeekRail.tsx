'use client';
import { ScrollView, View } from '@sos/ui/tw';
import { Heading, ResourceCard } from '@sos/ui';

export interface NewResourceItem {
  id: string;
  glyph: string;
  title: string;
  metadata: string;
}

export interface NewThisWeekRailProps {
  items?: NewResourceItem[];
}

const PLACEHOLDER: NewResourceItem[] = [
  { id: '1', glyph: '♪', title: 'Total Praise — Alto part', metadata: 'Alto part · 3:42' },
  { id: '2', glyph: '📄', title: 'Christmas folder — sheet music', metadata: 'PDF · 12 songs' },
  { id: '3', glyph: '🎬', title: 'Sectional recap video', metadata: 'Video · 18 min' },
];

/** "New this week" — horizontal rail per §8 Home brief. */
export function NewThisWeekRail({ items = PLACEHOLDER }: NewThisWeekRailProps) {
  return (
    <View className="gap-2">
      <Heading level={3} size="title" className="text-lg">New this week</Heading>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
        {items.map((item) => (
          <View key={item.id} className="w-72">
            <ResourceCard glyph={item.glyph} title={item.title} metadata={item.metadata} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
