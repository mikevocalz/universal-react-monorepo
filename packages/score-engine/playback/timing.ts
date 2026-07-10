/**
 * §11.1 anti-drift core — PURE math, no audio deps, fully unit-testable.
 * The score cursor derives from the AUDIO CLOCK via these functions;
 * a parallel JS timer is a stop-the-line bug.
 *
 * Score time (`scoreMs`, from the timemap at notated tempo) maps to audio
 * time via the tempo ratio: audioSeconds = scoreMs / 1000 / ratio.
 */
import type { TimemapEntry, NoteEvent } from '../derive/notes.ts';

export interface LoopRange {
  startMs: number;
  endMs: number;
}

/** tempoPercent 50–120 (§11.1) → playback ratio. */
export function tempoRatio(tempoPercent: number): number {
  const clamped = Math.min(120, Math.max(50, tempoPercent));
  return clamped / 100;
}

export function scoreMsToAudioSeconds(scoreMs: number, tempoPercent: number): number {
  return scoreMs / 1000 / tempoRatio(tempoPercent);
}

export function audioSecondsToScoreMs(audioSeconds: number, tempoPercent: number): number {
  return audioSeconds * 1000 * tempoRatio(tempoPercent);
}

/** Where is the cursor? Audio clock in, measure id out. Binary search. */
export function measureAtAudioTime(
  timemap: TimemapEntry[],
  audioSeconds: number,
  tempoPercent: number,
  loop?: LoopRange,
): string | undefined {
  let scoreMs = audioSecondsToScoreMs(audioSeconds, tempoPercent);
  if (loop) {
    const span = loop.endMs - loop.startMs;
    if (span > 0) scoreMs = loop.startMs + (((scoreMs - loop.startMs) % span) + span) % span;
  }
  let lo = 0, hi = timemap.length - 1, found: string | undefined;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (timemap[mid]!.tstamp <= scoreMs) {
      if (timemap[mid]!.measureOn) found = timemap[mid]!.measureOn;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  if (found) return found;
  // before the first entry: first measure
  return timemap.find((t) => t.measureOn)?.measureOn;
}

export interface ScheduledNote {
  midi: number;
  /** absolute audio-context seconds */
  startAt: number;
  stopAt: number;
  gainBus: string;
}

/**
 * Expand note events into an absolute schedule from `audioStartAt`, honoring
 * tempo and an optional measure loop (§11.1: loops recompute the schedule —
 * pitch stability is inherent, we re-time synthesized notes, never resample).
 */
export function buildSchedule(
  events: NoteEvent[],
  options: {
    audioStartAt: number;
    tempoPercent: number;
    gainBus: string;
    loop?: LoopRange;
    /** schedule this many loop iterations ahead (1 = single pass) */
    loopIterations?: number;
  },
): ScheduledNote[] {
  const { audioStartAt, tempoPercent, gainBus, loop, loopIterations = 1 } = options;
  const inWindow = loop
    ? events.filter((e) => e.onMs >= loop.startMs && e.onMs < loop.endMs)
    : events;
  const iterations = loop ? Math.max(1, loopIterations) : 1;
  const spanMs = loop ? loop.endMs - loop.startMs : 0;
  const out: ScheduledNote[] = [];
  for (let i = 0; i < iterations; i++) {
    for (const e of inWindow) {
      const base = loop ? e.onMs - loop.startMs + i * spanMs : e.onMs;
      const durMs = e.offMs - e.onMs;
      out.push({
        midi: e.midi,
        startAt: audioStartAt + scoreMsToAudioSeconds(base, tempoPercent),
        stopAt: audioStartAt + scoreMsToAudioSeconds(base + durMs, tempoPercent),
        gainBus,
      });
    }
  }
  return out.sort((a, b) => a.startAt - b.startAt);
}

/** Count-in clicks (§11.1): one measure of beats before entry. */
export function buildCountIn(
  beats: number,
  beatMs: number,
  audioStartAt: number,
  tempoPercent: number,
): ScheduledNote[] {
  return Array.from({ length: beats }, (_, i) => ({
    midi: i === 0 ? 88 : 76, // high tick on the downbeat
    startAt: audioStartAt + scoreMsToAudioSeconds(i * beatMs, tempoPercent),
    stopAt: audioStartAt + scoreMsToAudioSeconds(i * beatMs + 60, tempoPercent),
    gainBus: 'metronome',
  }));
}

export const midiToFrequency = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);
