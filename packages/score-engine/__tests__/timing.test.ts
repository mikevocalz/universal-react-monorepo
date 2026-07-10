/**
 * §11.1 acceptance: "cursor within one frame of audio over 5 min at 60% tempo."
 * The cursor is a pure function of the audio clock, so we prove the mapping
 * round-trips within one 60fps frame (16.67ms) across a synthetic 5-minute
 * timemap at 60% — plus loop wrap-around correctness.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  tempoRatio, scoreMsToAudioSeconds, audioSecondsToScoreMs,
  measureAtAudioTime, buildSchedule, midiToFrequency,
} from '../playback/timing.ts';
import type { TimemapEntry, NoteEvent } from '../derive/notes.ts';

const FRAME_MS = 1000 / 60;

// synthetic score: 150 measures × 2s = 5 minutes at notated tempo
const timemap: TimemapEntry[] = Array.from({ length: 150 }, (_, i) => ({
  tstamp: i * 2000,
  qstamp: i * 4,
  measureOn: `m${i + 1}`,
}));

test('tempo ratio clamps to the §11.1 50–120% window', () => {
  assert.equal(tempoRatio(60), 0.6);
  assert.equal(tempoRatio(10), 0.5);
  assert.equal(tempoRatio(500), 1.2);
});

test('cursor mapping drifts less than one frame over 5 minutes at 60%', () => {
  const tempo = 60;
  for (let scoreMs = 0; scoreMs <= 300_000; scoreMs += 137) {
    const audio = scoreMsToAudioSeconds(scoreMs, tempo);
    const roundTrip = audioSecondsToScoreMs(audio, tempo);
    assert.ok(Math.abs(roundTrip - scoreMs) < FRAME_MS,
      `drift ${Math.abs(roundTrip - scoreMs)}ms at ${scoreMs}`);
  }
  // measure resolution at the very end of the piece
  const endAudio = scoreMsToAudioSeconds(299_999, tempo);
  assert.equal(measureAtAudioTime(timemap, endAudio, tempo), 'm150');
});

test('measure lookup is exact at boundaries', () => {
  const tempo = 100;
  assert.equal(measureAtAudioTime(timemap, 0, tempo), 'm1');
  assert.equal(measureAtAudioTime(timemap, 1.999, tempo), 'm1');
  assert.equal(measureAtAudioTime(timemap, 2.0, tempo), 'm2');
  assert.equal(measureAtAudioTime(timemap, 179.5, tempo), 'm90');
});

test('loop range wraps the cursor without drift', () => {
  const tempo = 60;
  const loop = { startMs: 10_000, endMs: 14_000 }; // measures 6–7
  // 3.5 loops in: cursor must land mid-window, never past endMs
  const audioAt = scoreMsToAudioSeconds(10_000 + 4000 * 3.5, tempo);
  assert.equal(measureAtAudioTime(timemap, audioAt, tempo, loop), 'm7');
  const audioAtStart = scoreMsToAudioSeconds(10_000 + 4000 * 4, tempo);
  assert.equal(measureAtAudioTime(timemap, audioAtStart, tempo, loop), 'm6');
});

test('schedule honors tempo and loop iterations, stays sorted', () => {
  const events: NoteEvent[] = [
    { id: 'a', midi: 60, onMs: 0, offMs: 1000, measureId: 'm1' },
    { id: 'b', midi: 64, onMs: 1000, offMs: 2000, measureId: 'm1' },
    { id: 'c', midi: 67, onMs: 2500, offMs: 3000, measureId: 'm2' },
  ];
  const schedule = buildSchedule(events, {
    audioStartAt: 10, tempoPercent: 50, gainBus: 'soprano',
    loop: { startMs: 0, endMs: 2000 }, loopIterations: 2,
  });
  // loop window keeps a+b (onMs < 2000), two iterations = 4 notes
  assert.equal(schedule.length, 4);
  assert.equal(schedule[0]!.startAt, 10);                    // t=0 at 50% from base 10
  assert.equal(schedule[1]!.startAt, 12);                    // 1000ms → 2s at 50%
  assert.equal(schedule[2]!.startAt, 14);                    // second iteration
  assert.deepEqual([...schedule].sort((x, y) => x.startAt - y.startAt), schedule);
});

test('A440 sanity', () => {
  assert.equal(midiToFrequency(69), 440);
  assert.ok(Math.abs(midiToFrequency(60) - 261.63) < 0.01);
});
