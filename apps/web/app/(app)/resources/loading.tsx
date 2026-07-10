import { Container, LoadingSkeleton } from '@sos/ui';

// 16.3 instant navigation: stream shell while the screen resolves.
export default function Loading() {
  return (
    <Container width="wide" className="min-h-screen gap-4 py-6">
      <LoadingSkeleton variant="card" />
      <LoadingSkeleton variant="line" count={3} />
    </Container>
  );
}
