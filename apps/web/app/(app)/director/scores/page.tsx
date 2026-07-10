'use client';
import { useEffect, useState } from 'react';
import { Container, Heading, Text, EmptyState } from '@sos/ui';
import { PartMappingEditor, useCan, type DetectedPartShape } from '@sos/app';
import { detectDemoParts } from './actions';

export default function ScoreMappingPage() {
  const canManage = useCan('resources.upload');
  const [parts, setParts] = useState<DetectedPartShape[] | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (canManage) void detectDemoParts().then(setParts);
  }, [canManage]);

  if (!canManage) {
    return (
      <Container width="detail" className="min-h-screen py-12">
        <EmptyState icon={<Text className="text-4xl">🔒</Text>} title="Director access required" />
      </Container>
    );
  }
  return (
    <Container width="detail" className="mx-auto min-h-screen w-full max-w-screen-2xl gap-4 py-8">
      <Heading level={1} size="display-sm">Score Library</Heading>
      <Text tone="muted">
        Demo score (seed chorale) — mapping rules save to part_mappings at provisioning.
      </Text>
      {parts ? (
        <PartMappingEditor
          parts={parts}
          saving={false}
          onSave={() => setSaved(true)}
        />
      ) : null}
      {saved ? <Text className="text-ember-700">Mapping captured ✓ (persists at provisioning)</Text> : null}
    </Container>
  );
}
