import { Container, LoadingSkeleton } from '@sos/ui';

export default function SongLoading() {
  return (
    <Container width="detail" className="min-h-screen gap-4 py-8">
      <LoadingSkeleton variant="avatar" />
      <LoadingSkeleton variant="card" />
      <LoadingSkeleton variant="line" count={4} />
    </Container>
  );
}
