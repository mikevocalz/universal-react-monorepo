/**
 * §11.1 practice scheduler — written against the WEB AUDIO INTERFACE, not a
 * platform: react-native-audio-api (native) and window.AudioContext (web)
 * both satisfy `AudioContextLike` structurally; tests inject a fake.
 *
 * P1 audio MVP: synthesized notes (sine + soft envelope) per derived note
 * events. Per-part gain buses; solo / emphasize / mute-others mixing;
 * tempo 50–120% via schedule re-timing (pitch-stable by construction);
 * measure-range loops; count-in; metronome. The cursor NEVER runs on a JS
 * timer — callers read `currentScoreMs()` off the audio clock.
 */
import type { NoteEvent, TimemapEntry } from '../artifacts.ts';
import {
  buildSchedule, buildCountIn, midiToFrequency,
  audioSecondsToScoreMs, scoreMsToAudioSeconds, measureAtAudioTime, type LoopRange,
} from './timing.ts';

// ---- minimal structural Web Audio surface -----------------------------------
export interface AudioParamLike {
  value: number;
  setValueAtTime(value: number, time: number): unknown;
  linearRampToValueAtTime(value: number, time: number): unknown;
}
export interface AudioNodeLike {
  connect(target: AudioNodeLike): unknown;
  disconnect(): unknown;
}
export interface OscillatorLike extends AudioNodeLike {
  frequency: AudioParamLike;
  type: string;
  start(when: number): unknown;
  stop(when: number): unknown;
}
export interface GainLike extends AudioNodeLike {
  gain: AudioParamLike;
}
export interface AudioContextLike {
  currentTime: number;
  destination: AudioNodeLike;
  createOscillator(): OscillatorLike;
  createGain(): GainLike;
  /** browsers create contexts suspended until a user gesture (autoplay policy) */
  state?: string;
  resume?(): Promise<unknown>;
}

export type PartTarget =
  | 'soprano' | 'alto' | 'tenor' | 'bass' | 'piano' | 'solo' | 'accompaniment' | 'full';

export interface MixState {
  /** solo one part: everything else silent */
  soloPart?: PartTarget;
  /** "part louder, others softer" (§11.1 emphasis mode) */
  emphasizePart?: PartTarget;
  muted: Set<PartTarget>;
  metronome: boolean;
}

const ATTACK = 0.012;
const RELEASE = 0.05;
const EMPHASIS_GAIN = 1;
const DEEMPHASIS_GAIN = 0.25;

export class PracticeScheduler {
  private parts = new Map<PartTarget, NoteEvent[]>();
  private timemap: TimemapEntry[] = [];
  private buses = new Map<string, GainLike>();
  private active: { osc: OscillatorLike; env: GainLike }[] = [];
  private startedAtCtx = 0;   // ctx.currentTime when playback started
  private startedAtScoreMs = 0;
  private playing = false;
  private tempoPercent = 100;
  private loop?: LoopRange;
  private mix: MixState = { muted: new Set(), metronome: false };
  private beatMs = 500;

  private ctx: AudioContextLike;

  constructor(ctx: AudioContextLike) {
    this.ctx = ctx;
  }

  load(parts: { target: PartTarget; noteEvents: NoteEvent[] }[], timemap: TimemapEntry[]): void {
    this.stop();
    this.parts = new Map(parts.map((p) => [p.target, p.noteEvents]));
    this.timemap = timemap;
    const tempoEntry = timemap.find((t) => t.tempo);
    this.beatMs = tempoEntry?.tempo ? 60_000 / tempoEntry.tempo : 500;
  }

  setTempo(tempoPercent: number): void {
    const wasPlaying = this.playing;
    const at = this.currentScoreMs();
    if (wasPlaying) this.pause();
    this.tempoPercent = tempoPercent;
    if (wasPlaying) this.play(at);
  }

  setLoop(loop?: LoopRange): void {
    const wasPlaying = this.playing;
    const at = loop ? loop.startMs : this.currentScoreMs();
    if (wasPlaying) this.pause();
    this.loop = loop;
    if (wasPlaying) this.play(at);
  }

  setMix(mix: Partial<MixState>): void {
    this.mix = { ...this.mix, ...mix };
    // live-adjust buses without rescheduling
    for (const [name, bus] of this.buses) {
      bus.gain.setValueAtTime(this.gainFor(name as PartTarget), this.ctx.currentTime);
    }
  }

  private gainFor(part: PartTarget | 'metronome'): number {
    if (part === 'metronome') return this.mix.metronome ? 0.6 : 0;
    if (this.mix.soloPart) return part === this.mix.soloPart ? EMPHASIS_GAIN : 0;
    if (this.mix.muted.has(part)) return 0;
    if (this.mix.emphasizePart) {
      return part === this.mix.emphasizePart ? EMPHASIS_GAIN : DEEMPHASIS_GAIN;
    }
    return 0.7;
  }

  private bus(name: string): GainLike {
    let bus = this.buses.get(name);
    if (!bus) {
      bus = this.ctx.createGain();
      bus.gain.value = this.gainFor(name as PartTarget);
      bus.connect(this.ctx.destination);
      this.buses.set(name, bus);
    }
    return bus;
  }

  /** ±5s seek / jump-to-measure entry point (§11.1). */
  seekTo(scoreMs: number): void {
    const wasPlaying = this.playing;
    if (wasPlaying) this.pause();
    this.startedAtScoreMs = Math.max(0, scoreMs);
    if (wasPlaying) this.play(this.startedAtScoreMs);
  }

  play(fromScoreMs = this.startedAtScoreMs, withCountIn = false): void {
    // play() is always reached from a user gesture — the only place a
    // suspended (autoplay-blocked) context can legally be resumed.
    if (this.ctx.state === 'suspended') void this.ctx.resume?.();
    this.clearActive();
    const countInBeats = withCountIn ? 4 : 0;
    const countInSeconds = scoreMsToAudioSeconds(countInBeats * this.beatMs, this.tempoPercent);
    const startAt = this.ctx.currentTime + 0.05;

    if (countInBeats) {
      for (const tick of buildCountIn(countInBeats, this.beatMs, startAt, this.tempoPercent)) {
        this.spawn(tick.midi, tick.startAt, tick.stopAt, 'metronome');
      }
    }

    const noteStart = startAt + countInSeconds;
    for (const [target, events] of this.parts) {
      const shifted = events
        .filter((e) => (this.loop ? true : e.offMs > fromScoreMs))
        .map((e) => ({ ...e, onMs: e.onMs - fromScoreMs, offMs: e.offMs - fromScoreMs }))
        .filter((e) => e.offMs > 0);
      const schedule = buildSchedule(this.loop ? events : shifted, {
        audioStartAt: noteStart,
        tempoPercent: this.tempoPercent,
        gainBus: target,
        loop: this.loop
          ? { startMs: 0, endMs: this.loop.endMs - this.loop.startMs }
          : undefined,
        loopIterations: this.loop ? 100 : 1,
      });
      // loop mode plays the window relative to its start
      for (const n of schedule) {
        if (n.startAt < noteStart) continue;
        this.spawn(n.midi, n.startAt, n.stopAt, target);
      }
    }

    this.startedAtCtx = noteStart;
    this.startedAtScoreMs = this.loop ? this.loop.startMs : fromScoreMs;
    this.playing = true;
  }

  pause(): void {
    if (!this.playing) return;
    this.startedAtScoreMs = this.currentScoreMs();
    this.clearActive();
    this.playing = false;
  }

  stop(): void {
    this.clearActive();
    this.playing = false;
    this.startedAtScoreMs = 0;
  }

  /** THE cursor source: audio clock → score position (§11.1 anti-drift). */
  currentScoreMs(): number {
    if (!this.playing) return this.startedAtScoreMs;
    const elapsed = Math.max(0, this.ctx.currentTime - this.startedAtCtx);
    const raw = this.startedAtScoreMs + audioSecondsToScoreMs(elapsed, this.tempoPercent);
    if (this.loop) {
      const span = this.loop.endMs - this.loop.startMs;
      if (span > 0 && raw >= this.loop.startMs) {
        return this.loop.startMs + ((raw - this.loop.startMs) % span);
      }
    }
    return raw;
  }

  currentMeasureId(): string | undefined {
    if (!this.playing) {
      return measureAtAudioTime(this.timemap, 0, 100) && this.timemap
        .filter((t) => t.measureOn && t.tstamp <= this.startedAtScoreMs)
        .at(-1)?.measureOn;
    }
    const elapsed = this.ctx.currentTime - this.startedAtCtx;
    return measureAtAudioTime(
      this.timemap,
      elapsed + scoreMsToAudioSeconds(this.startedAtScoreMs, this.tempoPercent),
      this.tempoPercent,
      this.loop,
    );
  }

  isPlaying(): boolean {
    return this.playing;
  }

  private spawn(midi: number, startAt: number, stopAt: number, busName: string): void {
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToFrequency(midi), startAt);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0, startAt);
    env.gain.linearRampToValueAtTime(1, startAt + ATTACK);
    env.gain.setValueAtTime(1, Math.max(startAt + ATTACK, stopAt - RELEASE));
    env.gain.linearRampToValueAtTime(0, stopAt);
    osc.connect(env);
    env.connect(this.bus(busName));
    osc.start(startAt);
    osc.stop(stopAt + 0.02);
    this.active.push({ osc, env });
  }

  private clearActive(): void {
    for (const { osc, env } of this.active) {
      try { osc.stop(this.ctx.currentTime); } catch { /* already stopped */ }
      osc.disconnect();
      env.disconnect();
    }
    this.active = [];
  }
}
