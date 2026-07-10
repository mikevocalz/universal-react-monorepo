'use client';
import { useState } from 'react';
import { View } from '@sos/ui/tw';
import { Card, Heading, Text, Button, Select, EmptyState } from '@sos/ui';
import type { MappingRule } from '@sos/score-engine';

export interface DetectedPartShape {
  partId: string;
  name: string;
  staves: number;
  voices: number[];
  guess?: 'soprano' | 'alto' | 'tenor' | 'bass' | 'piano';
}

const TARGETS = ['soprano', 'alto', 'tenor', 'bass', 'piano', 'solo', 'ignore'] as const;

export interface PartMappingEditorProps {
  parts: DetectedPartShape[];
  saving?: boolean;
  onSave: (rules: MappingRule[]) => void;
  onPreview?: (rules: MappingRule[]) => void;
}

/** §11.1 Part Mapping: staff/voice → S/A/T/B/Piano/Solo/Ignore, preview
 *  before publish. Never assume scores label parts correctly. */
export function PartMappingEditor({ parts, saving, onSave, onPreview }: PartMappingEditorProps) {
  // one row per (part, voice) — shared staves split into voice rows
  const rows = parts.flatMap((p) =>
    p.voices.length > 1
      ? p.voices.map((v) => ({ key: `${p.partId}:v${v}`, part: p, voice: v }))
      : [{ key: p.partId, part: p, voice: undefined as number | undefined }],
  );
  const [mapping, setMapping] = useState<Record<string, MappingRule['target']>>(() =>
    Object.fromEntries(rows.map((r) => [
      r.key,
      r.part.guess ?? 'ignore',
    ])),
  );

  if (!parts.length) {
    return (
      <EmptyState
        icon={<Text className="text-4xl">🎼</Text>}
        title="No parts detected"
        description="Full-score audio plays until parts are mapped — ask for a cleaner MusicXML export if this persists."
      />
    );
  }

  const rules = (): MappingRule[] =>
    rows.map((r) => ({
      partId: r.part.partId,
      voice: r.voice,
      target: mapping[r.key] ?? 'ignore',
    }));

  return (
    <Card className="gap-4">
      <Heading level={2} size="title" className="text-lg">Part mapping</Heading>
      {rows.map((r) => (
        <View key={r.key} className="flex-row items-center gap-3">
          <View className="flex-1 gap-0.5">
            <Text className="font-medium">
              {r.part.name || `Unlabeled part ${r.part.partId}`}
              {r.voice != null ? ` — voice ${r.voice}` : ''}
            </Text>
            <Text variant="caption" tone="muted">
              {r.part.staves > 1 ? `${r.part.staves} staves` : '1 staff'}
              {r.part.guess ? ` · guessed ${r.part.guess}` : ' · needs manual mapping'}
            </Text>
          </View>
          <View className="w-40">
            <Select
              label=""
              aria-label={`Map ${r.part.name || r.part.partId}`}
              value={mapping[r.key]}
              onValueChange={(v) => setMapping((m) => ({ ...m, [r.key]: v as MappingRule['target'] }))}
            >
              {TARGETS.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </Select>
          </View>
        </View>
      ))}
      <View className="flex-row justify-end gap-2">
        {onPreview ? (
          <Button title="Preview parts" variant="outline" size="sm" onPress={() => onPreview(rules())} />
        ) : null}
        <Button title="Save mapping" size="sm" loading={saving} onPress={() => onSave(rules())} />
      </View>
    </Card>
  );
}
