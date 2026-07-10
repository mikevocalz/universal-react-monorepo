/**
 * §11.1 global audio-focus arbiter — THE contract between the persistent
 * media player and the practice engine. Exactly one owner at a time; taking
 * focus pauses the previous owner. Two simultaneous audio owners is a
 * stop-the-line bug. Pure module: no RN imports, unit-tested in @sos/testing.
 */
export type AudioFocusOwner = 'media-player' | 'practice-engine';

type PauseHandler = () => void;

const handlers = new Map<AudioFocusOwner, PauseHandler>();
let currentOwner: AudioFocusOwner | null = null;

/** Register the "you lost focus — pause yourself" handler for an owner. */
export function registerFocusHandler(owner: AudioFocusOwner, onPause: PauseHandler): () => void {
  handlers.set(owner, onPause);
  return () => {
    handlers.delete(owner);
    if (currentOwner === owner) currentOwner = null;
  };
}

/** Take focus. The previous owner (if different) is paused synchronously. */
export function requestAudioFocus(owner: AudioFocusOwner): void {
  if (currentOwner && currentOwner !== owner) {
    handlers.get(currentOwner)?.();
  }
  currentOwner = owner;
}

/** Release focus (only the current owner can). */
export function releaseAudioFocus(owner: AudioFocusOwner): void {
  if (currentOwner === owner) currentOwner = null;
}

export function getAudioFocusOwner(): AudioFocusOwner | null {
  return currentOwner;
}

/** Test seam. */
export function __resetAudioFocus(): void {
  handlers.clear();
  currentOwner = null;
}
