'use client';
import { MiniAudioPlayer } from '@sos/ui';
import { usePlayerStore } from '../store/player.store';
import { playbackService } from '../service/PlaybackEngine';

/** Store-fed mini player — rides the tab-bar accessory on native (§9 priority
 *  rule: audio wins) and docks bottom on web / primary-column edge in splits. */
export function MiniPlayerDock() {
  const track = usePlayerStore((s) => s.queue[s.index]);
  const playing = usePlayerStore((s) => s.playing);
  const position = usePlayerStore((s) => s.position);
  const setExpanded = usePlayerStore((s) => s.setExpanded);
  if (!track) return null;
  const progress = track.durationSeconds ? position / track.durationSeconds : 0;
  return (
    <MiniAudioPlayer
      title={track.title}
      subtitle={track.subtitle}
      coverUri={track.coverUri}
      playing={playing}
      progress={progress}
      onPlayPause={() => void playbackService.toggle()}
      onClose={() => playbackService.stop()}
      onPress={() => setExpanded(true)}
    />
  );
}
