'use client';
import { View, Pressable } from '@sos/ui/tw';
import { Text } from '@sos/ui';
import { buildMonthGrid } from '../../calendar';
import type { EventSummary } from '../types/events.types';

const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export interface MonthGridProps {
  events: EventSummary[];
  year: number;
  month: number;
  onSelectEvent?: (event: EventSummary) => void;
}

export function MonthGrid({ events, year, month, onSelectEvent }: MonthGridProps) {
  const cells = buildMonthGrid(events, year, month);
  return (
    <View className="gap-1">
      <View className="flex-row">
        {DOW.map((d, i) => (
          <Text key={i} variant="caption" tone="muted" className="flex-1 text-center">{d}</Text>
        ))}
      </View>
      {Array.from({ length: 6 }, (_, week) => (
        <View key={week} className="flex-row">
          {cells.slice(week * 7, week * 7 + 7).map((cell, i) => (
            <Pressable
              key={i}
              onPress={cell.events[0] ? () => onSelectEvent?.(cell.events[0]!) : undefined}
              className={`m-0.5 aspect-square flex-1 items-center justify-center rounded-md ${
                cell.events.length ? 'bg-burgundy-100' : ''
              }`}
              aria-label={cell.date.toDateString()}
            >
              <Text
                variant="caption"
                tone={cell.inMonth ? 'default' : 'muted'}
                className={cell.events.length ? 'font-semibold text-burgundy-800' : ''}
              >
                {cell.date.getDate()}
              </Text>
              {cell.events.length ? <View className="h-1 w-1 rounded-full bg-accent" /> : null}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
