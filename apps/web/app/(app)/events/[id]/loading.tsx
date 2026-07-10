import { Container, LoadingSkeleton } from '@sos/ui';

// 16.3 instant navigation: stream shell while the event detail resolves.
export default function EventDetailLoading() {
  return (
    <Container width="detail" className="min-h-screen gap-4 py-6">
      <LoadingSkeleton variant="card" />
      <LoadingSkeleton variant="line" count={4} />
    </Container>
  );
}
