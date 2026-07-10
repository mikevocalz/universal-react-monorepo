import { Container, LoadingSkeleton } from '@sos/ui';

export default function Loading() {
  return (
    <Container width="feed" className="min-h-screen gap-4 py-6">
      <LoadingSkeleton variant="line" count={5} />
    </Container>
  );
}
