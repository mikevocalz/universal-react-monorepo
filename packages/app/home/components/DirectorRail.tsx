'use client';
import { Card, Heading, Text, Avatar } from '@sos/ui';
import { View } from '@sos/ui/tw';

export interface DirectorRailProps {
  authorName?: string;
  message?: string;
  timestamp?: string;
}

/** "From the director" — client leaf; props stream from the Server Function
 *  when the RSC flag is on, or render locally as fallback (§4.1). */
export function DirectorRail({
  authorName = 'Bishop Chantel Renee Wright',
  message = 'Rehearsal focus this week: the Christmas folder, top to bottom. Come warmed up.',
  timestamp = 'This week',
}: DirectorRailProps) {
  return (
    <View className="gap-2">
      <Heading level={3} size="title" className="text-lg">From the director</Heading>
      <Card className="flex-row gap-3">
        <Avatar name={authorName} />
        <View className="flex-1 gap-1">
          <View className="flex-row items-center justify-between">
            <Text variant="caption" className="font-medium">{authorName}</Text>
            <Text variant="caption" tone="muted">{timestamp}</Text>
          </View>
          <Text tone="muted">{message}</Text>
        </View>
      </Card>
    </View>
  );
}
