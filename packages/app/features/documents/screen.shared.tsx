'use client';
import { useEffect } from 'react';
import { View, ScrollView } from '@sos/ui/tw';
import { Container, Heading, Text, DocumentCard, EmptyState, LoadingSkeleton } from '@sos/ui';
import { useDocuments, type DocumentItem } from '../../documents';
import { useRecentlyViewed } from '../../resources';

const CATEGORY_LABEL: Record<DocumentItem['category'], string> = {
  handbook: 'Handbook', bylaws: 'Bylaws', policies: 'Policies',
  minutes: 'Minutes', forms: 'Forms', other: 'Other',
};

const fmtMeta = (d: DocumentItem) => {
  const bits = ['PDF'];
  if (d.sizeBytes) bits.push(`${(d.sizeBytes / (1024 * 1024)).toFixed(1)} MB`);
  if (d.updatedAt) bits.push(`updated ${new Date(d.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
  return bits.join(' · ');
};

export function DocumentsScreen({ onOpenPdf }: { onOpenPdf?: (doc: DocumentItem) => void }) {
  const docs = useDocuments();
  const record = useRecentlyViewed((s) => s.record);
  useEffect(() => undefined, [record]);

  const byCategory = new Map<string, DocumentItem[]>();
  for (const d of docs.data ?? []) {
    byCategory.set(d.category, [...(byCategory.get(d.category) ?? []), d]);
  }

  return (
    <ScrollView className="mx-auto min-h-screen w-full max-w-screen-2xl flex-1 bg-surface">
      <Container width="feed" className="gap-5 py-6">
        <Heading level={1} size="display-sm">Documents</Heading>
        {docs.isLoading ? (
          <LoadingSkeleton variant="line" count={5} />
        ) : docs.isError ? (
          <EmptyState
            icon={<Text className="text-4xl">📄</Text>}
            title="Documents are unavailable"
            description={docs.error instanceof Error ? docs.error.message : undefined}
          />
        ) : !docs.data?.length ? (
          <EmptyState
            icon={<Text className="text-4xl">📄</Text>}
            title="No documents yet"
            description="Bylaws, forms, and the member handbook will live here."
          />
        ) : (
          [...byCategory.entries()].map(([cat, items]) => (
            <View key={cat} className="gap-2">
              <Text variant="label" tone="muted">{CATEGORY_LABEL[cat as DocumentItem['category']]}</Text>
              {items.map((d) => (
                <DocumentCard
                  key={d.id}
                  name={d.title}
                  metadata={fmtMeta(d)}
                  onPress={() => {
                    record({ type: 'document', id: d.id, title: d.title });
                    onOpenPdf?.(d);
                  }}
                />
              ))}
            </View>
          ))
        )}
      </Container>
    </ScrollView>
  );
}
