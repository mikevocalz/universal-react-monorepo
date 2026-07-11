'use client';
/**
 * Practice controller (§11.1) — owns THE scheduler instance, integrates the
 * global audio-focus arbiter (starting practice pauses the media player and
 * vice versa), and exposes a store-shaped surface for the practice screen.
 */
import { create } from 'zustand';
import { PracticeScheduler, type PartTarget, type LoopRange } from '@sos/score-engine/playback';
import type { DerivedScore } from '@sos/score-engine';
import { registerFocusHandler, requestAudioFocus, releaseAudioFocus } from '../player';
import { getAudioContext } from './get-audio-context';

interface PracticeState {
  score?: DerivedScore & { title: string };
  part: PartTarget;
  tempoPercent: number;
  playing: boolean;
  countIn: boolean;
  metronome: boolean;
  emphasize: boolean;
  loop?: LoopRange;
  learnedSections: number;
}

interface PracticeActions {
  load: (score: DerivedScore & { title: string }, defaultPart?: PartTarget) => void;
  setPart: (part: PartTarget) => void;
  setTempo: (tempoPercent: number) => void;
  toggleCountIn: () => void;
  toggleMetronome: () => void;
  toggleEmphasize: () => void;
  setLoop: (loop?: LoopRange) => void;
  playPause: () => void;
  seekBy: (deltaMs: number) => void;
  markSectionLearned: () => void;
  currentMeasureId: () => string | undefined;
  currentScoreMs: () => number;
  stop: () => void;
}

let scheduler: PracticeScheduler | null = null;
let unregisterFocus: (() => void) | null = null;

function getScheduler(): PracticeScheduler {
  scheduler ??= new PracticeScheduler(getAudioContext());
  return scheduler;
}

export const usePractice = create<PracticeState & PracticeActions>()((set, get) => ({
  part: 'full',
  tempoPercent: 100,
  playing: false,
  countIn: true,
  metronome: false,
  emphasize: true,
  learnedSections: 0,

  load: (score, defaultPart) => {
    const s = getScheduler();
    s.load(score.parts as never, score.timemap);
    unregisterFocus?.();
    unregisterFocus = registerFocusHandler('practice-engine', () => {
      s.pause();
      set({ playing: false });
    });
    const part = defaultPart ?? 'full';
    set({ score, part, playing: false });
    applyMix(part, get().emphasize, get().metronome);
  },

  setPart: (part) => {
    set({ part });
    applyMix(part, get().emphasize, get().metronome);
  },
  setTempo: (tempoPercent) => {
    getScheduler().setTempo(tempoPercent);
    set({ tempoPercent });
  },
  toggleCountIn: () => set((s) => ({ countIn: !s.countIn })),
  toggleMetronome: () => {
    const next = !get().metronome;
    set({ metronome: next });
    applyMix(get().part, get().emphasize, next);
  },
  toggleEmphasize: () => {
    const next = !get().emphasize;
    set({ emphasize: next });
    applyMix(get().part, next, get().metronome);
  },
  setLoop: (loop) => {
    getScheduler().setLoop(loop);
    set({ loop });
  },
  playPause: () => {
    const s = getScheduler();
    if (get().playing) {
      s.pause();
      releaseAudioFocus('practice-engine');
      set({ playing: false });
    } else {
      requestAudioFocus('practice-engine'); // §11.1: pauses the media player
      s.play(undefined, get().countIn);
      set({ playing: true });
    }
  },
  seekBy: (deltaMs) => {
    const s = getScheduler();
    s.seekTo(Math.max(0, s.currentScoreMs() + deltaMs));
    set({ playing: s.isPlaying() });
  },
  markSectionLearned: () =>
    // practice_sessions/practice_events writes land with provisioning; the
    // local counter keeps the §11.1 UX honest meanwhile.
    set((s) => ({ learnedSections: s.learnedSections + 1 })),
  currentMeasureId: () => getScheduler().currentMeasureId(),
  currentScoreMs: () => getScheduler().currentScoreMs(),
  stop: () => {
    getScheduler().stop();
    releaseAudioFocus('practice-engine');
    unregisterFocus?.();
    unregisterFocus = null;
    set({ playing: false });
  },
}));

function applyMix(part: PartTarget, emphasize: boolean, metronome: boolean) {
  getScheduler().setMix(
    part === 'full'
      ? { soloPart: undefined, emphasizePart: undefined, muted: new Set(), metronome }
      : emphasize
        ? { soloPart: undefined, emphasizePart: part, muted: new Set(), metronome }
        : { soloPart: part, emphasizePart: undefined, muted: new Set(), metronome },
  );
}
