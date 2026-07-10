'use client';
import { AudioContext } from 'react-native-audio-api';
import type { AudioContextLike } from '@sos/score-engine/playback';

let ctx: AudioContextLike | null = null;

export function getAudioContext(): AudioContextLike {
  ctx ??= new AudioContext() as unknown as AudioContextLike;
  return ctx;
}
