'use client';
import type { AudioContextLike } from '@sos/score-engine/playback';

let ctx: AudioContextLike | null = null;

export function getAudioContext(): AudioContextLike {
  ctx ??= new window.AudioContext() as unknown as AudioContextLike;
  return ctx;
}
