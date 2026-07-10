'use client';
import { View, Pressable } from '@sos/ui/tw';
import { AudioPlayer, BottomSheet, Text, Button } from '@sos/ui';
import { usePlayerStore } from '../store/player.store';
import { playbackService } from '../service/PlaybackEngine';

const RATES = [0.75, 1, 1.25, 1.5];

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
};

/** Expanded player (§11): queue, speed, bookmarks; lyrics/sheet links join
 *  when the songs domain lands (PROMPT-12/13). */
export function ExpandedPlayer() {
  const s = usePlayerStore();
  const track = s.queue[s.index];
  if (!track) return null;
  return (
    <BottomSheet open={s.expanded} onClose={() => s.setExpanded(false)} title="">
      <AudioPlayer
        title={track.title}
        subtitle={track.subtitle}
        coverUri={track.coverUri}
        playing={s.playing}
        progress={track.durationSeconds ? s.position / track.durationSeconds : 0}
        elapsedLabel={fmt(s.position)}
        durationLabel={track.durationSeconds ? fmt(track.durationSeconds) : '--:--'}
        onPlayPause={() => void playbackService.toggle()}
        onNext={s.index < s.queue.length - 1 ? () => void playbackService.next() : undefined}
        onPrev={s.index > 0 ? () => void playbackService.prev() : undefined}
        speedLabel={`${s.rate}×`}
        partLabel={undefined}
      />
      <View className="flex-row items-center justify-center gap-2 pt-2">
        <Pressable
          aria-label="Change speed"
          onPress={() => {
            const nextRate = RATES[(RATES.indexOf(s.rate) + 1) % RATES.length]!;
            void playbackService.setRate(nextRate);
          }}
          className="rounded-full bg-surface-sunken px-3 py-1"
        >
          <Text variant="caption">Speed {s.rate}×</Text>
        </Pressable>
        <Button title="Bookmark moment" variant="ghost" size="sm" onPress={s.addBookmark} />
      </View>
      {s.queue.length > 1 ? (
        <View className="gap-1 pt-3">
          <Text variant="label" tone="muted">Up next</Text>
          {s.queue.slice(s.index + 1, s.index + 4).map((t) => (
            <Text key={t.id} variant="caption" tone="muted" numberOfLines={1}>{t.title}</Text>
          ))}
        </View>
      ) : null}
    </BottomSheet>
  );
}
