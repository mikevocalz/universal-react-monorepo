'use client';

import { useEffect, useRef, useState } from 'react';
import { WebScoreView } from '@sos/score-engine/web-view';
import { PracticeScheduler, type PartTarget } from '@sos/score-engine/playback';
import type { DerivedScore, NoteBox } from '@sos/score-engine';
import oldHundredthScore from '../../../../packages/app/practice/old-hundredth-satb.json';

type AudioWindow = Window & typeof globalThis & {
  webkitAudioContext?: typeof AudioContext;
};

const PARTS: PartTarget[] = ['full', 'soprano', 'alto', 'tenor', 'bass'];
const SCORE = oldHundredthScore as DerivedScore & { title: string };
const END_MS = SCORE.timemap.at(-1)?.tstamp ?? 0;
let sharedAudioContext: AudioContext | null = null;

function getBrowserAudioContext() {
  const audioWindow = window as AudioWindow;
  const AudioContextCtor = audioWindow.AudioContext || audioWindow.webkitAudioContext;
  if (!AudioContextCtor) return null;
  sharedAudioContext ??= new AudioContextCtor();
  return sharedAudioContext;
}

function formatTime(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function SongScorePlayer() {
  const [containerWidth, setContainerWidth] = useState(0);
  const [part, setPart] = useState<PartTarget>('full');
  const [tempo, setTempo] = useState(100);
  const [playing, setPlaying] = useState(false);
  const [scoreMs, setScoreMs] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const schedulerRef = useRef<PracticeScheduler | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry?.contentRect.width ?? 0);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ctx = getBrowserAudioContext();
    if (!ctx) return;
    const scheduler = new PracticeScheduler(ctx);
    scheduler.load(SCORE.parts as never, SCORE.timemap);
    scheduler.setMix({ emphasizePart: undefined, muted: new Set(), metronome: true });
    schedulerRef.current = scheduler;
    return () => {
      scheduler.stop();
      schedulerRef.current = null;
    };
  }, []);

  useEffect(() => {
    schedulerRef.current?.setTempo(tempo);
  }, [tempo]);

  useEffect(() => {
    schedulerRef.current?.setMix(
      part === 'full'
        ? { soloPart: undefined, emphasizePart: undefined, muted: new Set(), metronome: true }
        : { soloPart: undefined, emphasizePart: part, muted: new Set(), metronome: true },
    );
  }, [part]);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }
    const tick = () => {
      const scheduler = schedulerRef.current;
      if (!scheduler) return;
      const nextMs = scheduler.currentScoreMs();
      if (nextMs >= END_MS) {
        scheduler.pause();
        scheduler.seekTo(0);
        setPlaying(false);
        setScoreMs(0);
        return;
      }
      setScoreMs(nextMs);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [playing]);

  const layout = SCORE.layouts.find((entry) => entry.width === 'desktop') ?? SCORE.layouts[0];
  const page = layout.pages[0];
  const canvasWidth = Math.max(320, Math.min(containerWidth || 900, 1120));
  const canvasHeight = Math.round(
    canvasWidth * ((page.geometry.viewBox.height || 1) / (page.geometry.viewBox.width || 1)),
  );
  const activeNotes: NoteBox[] = (page.geometry.notes ?? []).filter(
    (note) => note.onMs <= scoreMs && scoreMs < note.offMs,
  );

  const seekTo = (nextMs: number) => {
    const clamped = Math.max(0, Math.min(END_MS, nextMs));
    schedulerRef.current?.seekTo(clamped);
    setScoreMs(clamped);
  };

  const togglePlay = () => {
    const scheduler = schedulerRef.current;
    if (!scheduler) return;
    if (playing) {
      scheduler.pause();
      setPlaying(false);
    } else {
      if (scoreMs >= END_MS) seekTo(0);
      scheduler.play(undefined, false);
      setPlaying(true);
    }
  };

  return (
    <main className="min-h-screen bg-surface">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-burgundy-700">
            Song player
          </p>
          <h1 className="mt-3 font-display text-display-sm leading-tight text-text sm:text-display-md">
            {SCORE.title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted">
            Public-domain SATB hymn notation with moving beat line, active noteheads,
            part emphasis, tempo, and structured score playback.
          </p>
        </header>

        <section className="overflow-hidden rounded-[1.25rem] border border-border bg-surface-raised shadow-card">
          <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div ref={containerRef} className="min-w-0 border-b border-border bg-[#fdfbf7] p-4 lg:border-b-0 lg:border-r">
              <div className="overflow-hidden rounded-card border border-border bg-[#fdfbf7] shadow-card">
                <WebScoreView
                  page={page}
                  width={canvasWidth}
                  height={canvasHeight}
                  activeNotes={activeNotes}
                  watermark="Songs of Solomon · member preview"
                  pageNumber={1}
                  pageCount={layout.pages.length}
                />
              </div>
            </div>

            <aside className="flex flex-col gap-5 p-5">
              <div className="flex flex-wrap gap-2">
                {PARTS.map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => setPart(entry)}
                    className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                      part === entry ? 'bg-primary text-on-primary' : 'bg-surface text-text-muted'
                    }`}
                  >
                    {entry === 'full' ? 'Full' : entry.charAt(0).toUpperCase() + entry.slice(1)}
                  </button>
                ))}
              </div>

              <label className="grid gap-2 rounded-card border border-border bg-surface p-4">
                <span className="text-sm font-semibold text-text">Tempo</span>
                <input
                  type="range"
                  min={50}
                  max={120}
                  step={5}
                  value={tempo}
                  onChange={(event) => setTempo(Number(event.target.value))}
                  className="accent-[var(--color-accent)]"
                />
                <span className="text-xs text-text-muted">{tempo}%</span>
              </label>

              <div className="rounded-card bg-surface p-4 shadow-card">
                <div className="flex items-center justify-between text-sm font-medium text-text-muted">
                  <span>{formatTime(scoreMs)}</span>
                  <span>{formatTime(END_MS)}</span>
                </div>
                <input
                  aria-label="Seek score"
                  type="range"
                  min={0}
                  max={END_MS}
                  step={100}
                  value={Math.min(scoreMs, END_MS)}
                  onChange={(event) => seekTo(Number(event.target.value))}
                  className="mt-3 w-full accent-[var(--color-accent)]"
                />
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => seekTo(scoreMs - 2000)}
                    className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-text"
                  >
                    -2s
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="min-w-28 rounded-full bg-primary px-6 py-3 font-semibold text-on-primary"
                  >
                    {playing ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={() => seekTo(scoreMs + 2000)}
                    className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-text"
                  >
                    +2s
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    schedulerRef.current?.stop();
                    setPlaying(false);
                    seekTo(0);
                  }}
                  className="mt-3 w-full rounded-full border border-border px-4 py-2 text-sm font-semibold text-text-muted"
                >
                  Restart
                </button>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
