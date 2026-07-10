/** Scheduler behavior against a fake WebAudio context: buses, mixing modes,
 *  count-in, pause/resume position, tempo changes. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PracticeScheduler, type AudioContextLike } from '../playback/scheduler.ts';
import type { NoteEvent, TimemapEntry } from '../derive/notes.ts';

interface SpawnedOsc { freq: number; startAt: number; stopAt: number }

function fakeContext() {
  const spawned: SpawnedOsc[] = [];
  const buses: Record<string, number[]> = {};
  const ctx: AudioContextLike & { advance: (s: number) => void; spawned: SpawnedOsc[]; buses: Record<string, number[]> } = {
    currentTime: 0,
    destination: { connect: () => undefined, disconnect: () => undefined },
    advance(s: number) { ctx.currentTime += s; },
    spawned,
    buses,
    createOscillator() {
      const rec: SpawnedOsc = { freq: 0, startAt: -1, stopAt: -1 };
      return {
        type: 'sine',
        frequency: {
          value: 0,
          setValueAtTime(v: number) { rec.freq = v; },
          linearRampToValueAtTime() { return undefined; },
        },
        connect: () => undefined,
        disconnect: () => undefined,
        start(when: number) { rec.startAt = when; spawned.push(rec); },
        stop(when: number) { if (rec.stopAt < 0) rec.stopAt = when; },
      };
    },
    createGain() {
      const values: number[] = [];
      const key = `bus${Object.keys(buses).length}`;
      buses[key] = values;
      return {
        gain: {
          set value(v: number) { values.push(v); },
          get value() { return values.at(-1) ?? 0; },
          setValueAtTime(v: number) { values.push(v); },
          linearRampToValueAtTime(v: number) { values.push(v); },
        },
        connect: () => undefined,
        disconnect: () => undefined,
      };
    },
  };
  return ctx;
}

const events = (part: string): NoteEvent[] => [
  { id: `${part}1`, midi: 60, onMs: 0, offMs: 1000, measureId: 'm1' },
  { id: `${part}2`, midi: 62, onMs: 1000, offMs: 2000, measureId: 'm1' },
];
const timemap: TimemapEntry[] = [
  { tstamp: 0, qstamp: 0, measureOn: 'm1', tempo: 120 },
  { tstamp: 2000, qstamp: 4, measureOn: 'm2' },
];

test('plays loaded parts; count-in precedes the first note', () => {
  const ctx = fakeContext();
  const s = new PracticeScheduler(ctx);
  s.load([{ target: 'soprano', noteEvents: events('s') }], timemap);
  s.play(0, true);
  // 4 count-in ticks + 2 notes
  assert.equal(ctx.spawned.length, 6);
  const firstNote = ctx.spawned[4]!;
  const lastTick = ctx.spawned[3]!;
  assert.ok(firstNote.startAt > lastTick.startAt, 'notes start after count-in');
});

test('pause freezes the cursor at the audio clock; resume continues', () => {
  const ctx = fakeContext();
  const s = new PracticeScheduler(ctx);
  s.load([{ target: 'alto', noteEvents: events('a') }], timemap);
  s.play(0);
  ctx.advance(1.05); // includes the 0.05 start latency
  const at = s.currentScoreMs();
  assert.ok(Math.abs(at - 1000) < 20, `expected ~1000, got ${at}`);
  s.pause();
  ctx.advance(5);
  assert.equal(s.currentScoreMs(), at, 'paused cursor must not move');
});

test('tempo change at 50% doubles wall time between notes', () => {
  const ctx = fakeContext();
  const s = new PracticeScheduler(ctx);
  s.load([{ target: 'tenor', noteEvents: events('t') }], timemap);
  s.setTempo(50);
  s.play(0);
  const [n1, n2] = ctx.spawned;
  assert.ok(Math.abs((n2!.startAt - n1!.startAt) - 2) < 0.001, '1000ms gap → 2s at 50%');
});

test('solo mode silences other buses; emphasize dims them', () => {
  const ctx = fakeContext();
  const s = new PracticeScheduler(ctx);
  s.load(
    [
      { target: 'soprano', noteEvents: events('s') },
      { target: 'bass', noteEvents: events('b') },
    ],
    timemap,
  );
  s.play(0);
  s.setMix({ soloPart: 'soprano' });
  const gains = Object.values(ctx.buses).map((v) => v.at(-1));
  assert.ok(gains.includes(1) && gains.includes(0), `solo: expected 1 and 0, saw ${gains}`);
  s.setMix({ soloPart: undefined, emphasizePart: 'bass' });
  const gains2 = Object.values(ctx.buses).map((v) => v.at(-1));
  assert.ok(gains2.includes(0.25), 'others dimmed to 0.25 in emphasis mode');
});

test('measure cursor follows the audio clock through a loop', () => {
  const ctx = fakeContext();
  const s = new PracticeScheduler(ctx);
  s.load([{ target: 'full', noteEvents: events('f') }], timemap);
  s.setLoop({ startMs: 0, endMs: 2000 });
  s.play(0);
  ctx.advance(0.06 + 2.5); // past one loop iteration (2s) + half
  const at = s.currentScoreMs();
  assert.ok(at >= 0 && at < 2000, `loop cursor wrapped: ${at}`);
});
