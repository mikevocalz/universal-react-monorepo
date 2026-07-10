'use client';
import { View, Pressable } from '@sos/ui/tw';
import { Text, VoicePartBadge } from '@sos/ui';
import { haptics } from '@sos/ui/haptics';
import type { SongPart } from '../types';

const PART_LABEL: Record<SongPart['part'], string> = {
  soprano: 'Soprano', alto: 'Alto', tenor: 'Tenor', bass: 'Bass',
  piano: 'Piano', solo: 'Solo', accompaniment: 'Accompaniment', full: 'Full choir',
};

const fmt = (s?: number) =>
  s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '--:--';

export interface PartTracklistProps {
  parts: SongPart[];
  /** the member's own voice part gets the ● emphasis */
  memberPart?: 'soprano' | 'alto' | 'tenor' | 'bass';
  /** §11 offline badges */
  downloadedIds?: Set<string>;
  onPlay: (part: SongPart) => void;
  onDownload?: (part: SongPart) => void;
}

/** §8: SATB part recordings as a tracklist with per-row play/download. */
export function PartTracklist({ parts, memberPart, downloadedIds, onPlay, onDownload }: PartTracklistProps) {
  return (
    <View className="overflow-hidden rounded-card border border-border bg-surface-raised">
      {parts.map((p, i) => {
        const mine = p.part === memberPart;
        return (
          <View
            key={p.id}
            className={`flex-row items-center gap-3 px-4 py-3 ${
              i > 0 ? 'border-t border-border' : ''
            } ${mine ? 'bg-ember-50' : ''}`}
          >
            <Pressable
              onPress={() => { haptics.tap(); onPlay(p); }}
              aria-label={`Play ${PART_LABEL[p.part]}`}
              className="h-11 w-11 items-center justify-center rounded-full bg-primary transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none"
            >
              <Text className="text-lg text-on-primary">▶</Text>
            </Pressable>
            <View className="flex-1 flex-row items-center gap-2">
              <Text className={mine ? 'font-semibold' : ''}>{PART_LABEL[p.part]}</Text>
              {mine ? <VoicePartBadge part={p.part as never} /> : null}
            </View>
            {downloadedIds?.has(p.id) ? (
              <Text variant="caption" className="text-ember-600">✓ offline</Text>
            ) : null}
            <Text variant="caption" tone="muted">{fmt(p.durationSeconds)}</Text>
            {onDownload && p.audioUrl ? (
              <Pressable
                onPress={() => { haptics.success(); onDownload(p); }}
                aria-label={`Download ${PART_LABEL[p.part]}`}
                className="h-11 w-11 items-center justify-center rounded-full"
              >
                <Text tone="muted" className="text-lg">↓</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
