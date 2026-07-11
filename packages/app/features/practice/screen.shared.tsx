'use client';
import { useEffect, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { useWindowDimensions } from 'react-native';
import { View, ScrollView, Pressable } from '@sos/ui/tw';
import { Container, Heading, Text, Button, IconButton, Checkbox } from '@sos/ui';
import { haptics } from '@sos/ui/haptics';
import { useSession } from '../../auth/session';
import { usePractice } from '../../practice';
import type { DerivedPage, DerivedScore, LayoutWidth, NoteBox } from '@sos/score-engine';
import demoScore from '../../practice/demo-score.json';

const PARTS = ['full', 'soprano', 'alto', 'tenor', 'bass'] as const;

export interface PracticeScreenProps {
  /** ScoreCanvas is Skia — injected per platform (CanvasKit lazy web). */
  renderCanvas: (props: {
    page: DerivedPage;
    width: number;
    height: number;
    activeMeasureId?: string;
    activeNotes?: NoteBox[];
    watermark: string;
  }) => React.ReactNode;
}

// §11.1 practice player: part selector defaulting to profile voice part,
// emphasis/solo, tempo 50–120 pitch-stable, loop, count-in, metronome, ±5s,
// mark-learned. Cursor polled FROM THE AUDIO CLOCK (rAF against scheduler).
export function PracticeScreen({ renderCanvas }: PracticeScreenProps) {
  const session = useSession();
  const practice = usePractice();
  const { width } = useWindowDimensions();
  const [activeMeasure, setActiveMeasure] = useState<string | undefined>();
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    practice.load(demoScore as never, session.voicePart ?? 'full');
    return () => practice.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per mount
  }, []);

  // cursor: read the audio clock every frame while playing (never a parallel timer)
  useEffect(() => {
    if (!practice.playing) return;
    let raf: number;
    const tick = () => {
      setActiveMeasure(practice.currentMeasureId());
      // 100ms quantized: note highlights only re-render when the beat moves
      setNowMs(Math.floor(practice.currentScoreMs() / 100) * 100);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- controller identity is stable
  }, [practice.playing]);

  const layoutKey: LayoutWidth = width >= 1200 ? 'desktop' : width >= 800 ? 'tablet' : 'phone';
  const score = practice.score;
  const layout = score?.layouts.find((l) => l.width === layoutKey) ?? score?.layouts[0];
  // responsive: measure the actual container (rails/panes shrink the window share)
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setMeasuredWidth(e.nativeEvent.layout.width);
  const canvasWidth = Math.max(280, Math.min(measuredWidth || width - 32, 1100));

  if (!score || !layout) return null;

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="wide" className="gap-4 py-6">
        <Heading level={1} size="display-sm">{score.title}</Heading>

        {/* part selector — defaults to the member's voice part (§11.1) */}
        <View className="flex-row flex-wrap gap-1 self-start rounded-full bg-surface-sunken p-1">
          {PARTS.map((p) => (
            <Pressable
              key={p}
              role="tab"
              aria-selected={practice.part === p}
              onPress={() => { haptics.selection(); practice.setPart(p); }}
              className={`rounded-full px-4 py-1.5 ${practice.part === p ? 'bg-surface-raised shadow-card' : ''}`}
            >
              <Text variant="caption" className={practice.part === p ? 'font-semibold text-primary' : 'text-text-muted'}>
                {p === 'full' ? 'Full choir' : p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {layout.pages.map((page, i) => (
          <View key={i} onLayout={onLayout} className="items-center overflow-hidden rounded-card border border-border">
            {renderCanvas({
              page,
              width: canvasWidth,
              // aspect-correct: height follows the derived page's own viewBox
              height: Math.round(canvasWidth *
                ((page.geometry.viewBox.height || 1) / (page.geometry.viewBox.width || 1))),
              activeMeasureId: activeMeasure,
              activeNotes: practice.playing
                ? (page.geometry.notes ?? []).filter((n) => n.onMs <= nowMs && nowMs < n.offMs)
                : [],
              watermark: `${session.displayName ?? 'Member'} · ${new Date().toLocaleDateString()}`,
            })}
          </View>
        ))}

        {/* transport + practice controls */}
        <View className="gap-3 rounded-card bg-surface-raised p-4 shadow-card">
          <View className="flex-row items-center justify-center gap-6">
            <IconButton aria-label="Back 5 seconds" variant="ghost"
              icon={<Text className="text-lg">−5s</Text>} onPress={() => practice.seekBy(-5000)} />
            <Pressable
              onPress={() => { haptics.tap(); practice.playPause(); }}
              aria-label={practice.playing ? 'Pause' : 'Play'}
              className="h-16 w-16 items-center justify-center rounded-full bg-primary transition-opacity duration-fast active:opacity-80 motion-reduce:transition-none"
            >
              <Text className="text-3xl text-on-primary">{practice.playing ? '⏸' : '▶'}</Text>
            </Pressable>
            <IconButton aria-label="Forward 5 seconds" variant="ghost"
              icon={<Text className="text-lg">+5s</Text>} onPress={() => practice.seekBy(5000)} />
          </View>

          <View className="flex-row items-center justify-center gap-3">
            <Text variant="label" tone="muted">Tempo</Text>
            <IconButton aria-label="Slower" variant="outline" size="sm"
              icon={<Text>−</Text>}
              onPress={() => practice.setTempo(Math.max(50, practice.tempoPercent - 5))} />
            <Text className="w-14 text-center font-medium">{practice.tempoPercent}%</Text>
            <IconButton aria-label="Faster" variant="outline" size="sm"
              icon={<Text>＋</Text>}
              onPress={() => practice.setTempo(Math.min(120, practice.tempoPercent + 5))} />
          </View>

          <View className="flex-row flex-wrap items-center justify-center gap-4">
            <Checkbox checked={practice.countIn} onChange={practice.toggleCountIn} label="Count-in" />
            <Checkbox checked={practice.metronome} onChange={practice.toggleMetronome} label="Metronome" />
            {practice.part !== 'full' ? (
              <Checkbox
                checked={practice.emphasize}
                onChange={practice.toggleEmphasize}
                label={practice.emphasize ? 'My part louder' : 'My part solo'}
              />
            ) : null}
          </View>

          <View className="flex-row items-center justify-center gap-3">
            <Button
              title={practice.loop ? 'Clear loop' : 'Loop measures 1–2'}
              variant="outline" size="sm"
              onPress={() =>
                practice.setLoop(practice.loop ? undefined : { startMs: 0, endMs: 4000 })
              }
            />
            <Button
              title={`Mark section learned (${practice.learnedSections})`}
              variant="ghost" size="sm"
              onPress={() => { haptics.success(); practice.markSectionLearned(); }}
            />
          </View>
        </View>
      </Container>
    </ScrollView>
  );
}
