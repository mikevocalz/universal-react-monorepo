'use client';
/**
 * Headless playback engine (§11) on react-native-audio-api (project decision:
 * ONE WebAudio-family engine for the persistent player AND the practice
 * engine). Mount exactly once per app shell.
 * - <Audio> element streams via HTTP ranges (SDK-recommended path)
 * - PlaybackNotificationManager = lock-screen / Bluetooth remote controls
 * - AudioManager = session options, interruption observation (calls pause us)
 * Docs: https://docs.swmansion.com/react-native-audio-api/
 */
import { useEffect, useRef } from 'react';
import {
  Audio, AudioManager, PlaybackNotificationManager, type AudioTagHandle,
} from 'react-native-audio-api';
import { Platform } from 'react-native';
import { usePlayerStore, type PlayerTrack } from '../store/player.store';
import { registerFocusHandler, requestAudioFocus, releaseAudioFocus } from './audio-focus';

let engineRef: AudioTagHandle | null = null;

/** Imperative controls used by UI components (store stays the state source). */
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
    engineRef?.seekToTime(seconds);
    usePlayerStore.getState().setPosition(seconds);
  },
  setRate(rate: number) {
    engineRef?.setPlaybackRate(rate);
    usePlayerStore.getState().setRate(rate);
  },
  stop() {
    usePlayerStore.getState().clear();
    releaseAudioFocus('media-player');
    void PlaybackNotificationManager.hide().catch(() => undefined);
  },
};

export function PlaybackEngine() {
  const ref = useRef<AudioTagHandle>(null);
  const track = usePlayerStore((s) => s.queue[s.index]);
  const playing = usePlayerStore((s) => s.playing);
  const rate = usePlayerStore((s) => s.rate);

  // one-time session + arbiter + remote-control wiring
  useEffect(() => {
    if (Platform.OS !== 'web') {
      AudioManager.setAudioSessionOptions({
        iosCategory: 'playback',
        iosMode: 'default',
        iosOptions: [],
      } as never);
      AudioManager.observeAudioInterruptions(true); // calls/other apps pause us
    }
    const offFocus = registerFocusHandler('media-player', () => {
      usePlayerStore.getState().setPlaying(false);
    });
    const subs = [
      PlaybackNotificationManager.addEventListener('playbackNotificationPlay', () =>
        playbackService.toggle()),
      PlaybackNotificationManager.addEventListener('playbackNotificationPause', () =>
        playbackService.toggle()),
      PlaybackNotificationManager.addEventListener('playbackNotificationNextTrack', () =>
        playbackService.next()),
      PlaybackNotificationManager.addEventListener('playbackNotificationPreviousTrack', () =>
        playbackService.prev()),
      PlaybackNotificationManager.addEventListener('playbackNotificationSeekTo', (e) =>
        playbackService.seekTo((e as { value: number }).value)),
    ];
    return () => {
      offFocus();
      subs.forEach((s) => s.remove());
    };
  }, []);

  // play/pause follows the store
  useEffect(() => {
    if (!engineRef) return;
    if (playing) engineRef.play();
    else engineRef.pause();
  }, [playing, track?.id]);

  // lock-screen metadata follows the track
  useEffect(() => {
    if (!track) return;
    void PlaybackNotificationManager.show({
      title: track.title,
      artist: track.subtitle ?? 'Songs of Solomon',
      artwork: track.coverUri,
      duration: track.durationSeconds,
      speed: rate,
    }).catch(() => undefined);
  }, [track, rate]);

  if (!track) return null;
  return (
    <Audio
      ref={(h) => {
        engineRef = h;
        (ref as { current: AudioTagHandle | null }).current = h;
      }}
      source={{ uri: track.uri }}
      autoPlay={playing}
      onPositionChange={(seconds) => usePlayerStore.getState().setPosition(seconds)}
      onEnded={() => {
        const s = usePlayerStore.getState();
        if (s.index < s.queue.length - 1) s.next();
        else s.setPlaying(false);
      }}
      onPlay={() => usePlayerStore.getState().setPlaying(true)}
      onPause={() => usePlayerStore.getState().setPlaying(false)}
    />
  );
}
