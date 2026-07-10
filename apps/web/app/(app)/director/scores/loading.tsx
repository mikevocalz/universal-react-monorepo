import { Container, LoadingSkeleton } from '@sos/ui';

export default function Loading() {
  return (
    <Container width="detail" className="min-h-screen gap-4 py-8">
      <LoadingSkeleton variant="card" />
    </Container>
  );
}
