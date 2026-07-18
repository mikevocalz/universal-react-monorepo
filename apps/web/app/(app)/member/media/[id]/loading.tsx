import { Container, LoadingSkeleton } from '@sos/ui';

// 16.3 instant navigation: stream shell while the video resolves.
export default function MediaItemLoading() {
  return (
    <Container width="detail" className="min-h-screen gap-4 py-6">
      <LoadingSkeleton variant="card" />
    </Container>
  );
}
