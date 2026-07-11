'use client';
/**
 * PLATFORM FORK — justification (§7): the web player uses the platform's own
 * media stack — an HTML5 <audio> element (range streaming for free) plus the
 * browser MediaSession API for lock-screen/hardware-key controls. The native
 * fork runs react-native-audio-api. Same store, same service interface.
 */
import { useEffect, useRef } from 'react';
import { usePlayerStore, type PlayerTrack } from '../store/player.store';
import { registerFocusHandler, requestAudioFocus, releaseAudioFocus } from './audio-focus';

let el: HTMLAudioElement | null = null;

export const playbackService = {
  playQueue(queue: PlayerTrack[], startIndex = 0) {
    usePlayerStore.getState().setQueue(queue, startIndex);
    requestAudioFocus('media-player');
    usePlayerStore.getState().setPlaying(true);
  },
  toggle() {
    const s = usePlayerStore.getState();
    if (!s.current()) return;
    if (s.playing) {
      s.setPlaying(false);
      releaseAudioFocus('media-player');
    } else {
      requestAudioFocus('media-player');
      s.setPlaying(true);
    }
  },
  next() {
    const s = usePlayerStore.getState();
    if (s.index < s.queue.length - 1) {
      s.next();
      s.setPlaying(true);
    }
  },
  prev() {
    const s = usePlayerStore.getState();
    s.prev();
    s.setPlaying(true);
  },
  seekTo(seconds: number) {
    if (el) el.currentTime = seconds;
    usePlayerStore.getState().setPosition(seconds);
  },
  setRate(rate: number) {
    if (el) el.playbackRate = rate;
    usePlayerStore.getState().setRate(rate);
  },
  stop() {
    el?.pause();
    usePlayerStore.getState().clear();
    releaseAudioFocus('media-player');
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
  },
};

export function PlaybackEngine() {
  const ref = useRef<HTMLAudioElement>(null);
  const track = usePlayerStore((s) => s.queue[s.index]);
  const playing = usePlayerStore((s) => s.playing);
  const rate = usePlayerStore((s) => s.rate);

  useEffect(() => {
    const offFocus = registerFocusHandler('media-player', () => {
      usePlayerStore.getState().setPlaying(false);
    });
    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('play', () => playbackService.toggle());
      navigator.mediaSession.setActionHandler('pause', () => playbackService.toggle());
      navigator.mediaSession.setActionHandler('nexttrack', () => playbackService.next());
      navigator.mediaSession.setActionHandler('previoustrack', () => playbackService.prev());
      navigator.mediaSession.setActionHandler('seekto', (d) => {
        if (d.seekTime != null) playbackService.seekTo(d.seekTime);
      });
    }
    return offFocus;
  }, []);

  useEffect(() => {
    el = ref.current;
    if (!el) return;
    if (playing) void el.play().catch(() => usePlayerStore.getState().setPlaying(false));
    else el.pause();
  }, [playing, track?.id]);

  useEffect(() => {
    if (el) el.playbackRate = rate;
  }, [rate]);

  useEffect(() => {
    if (!track || !('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.subtitle ?? 'Songs of Solomon',
      artwork: track.coverUri ? [{ src: track.coverUri }] : [],
    });
  }, [track]);

  if (!track) return null;
  return (
    <audio
      ref={ref}
      src={track.uri}
      autoPlay={playing}
      onTimeUpdate={(e) => usePlayerStore.getState().setPosition(e.currentTarget.currentTime)}
      onEnded={() => {
        const s = usePlayerStore.getState();
        if (s.index < s.queue.length - 1) s.next();
        else s.setPlaying(false);
      }}
      onPlay={() => usePlayerStore.getState().setPlaying(true)}
      onPause={() => usePlayerStore.getState().setPlaying(false)}
      style={{ display: 'none' }}
    />
  );
}
