import { Container, LoadingSkeleton } from '@sos/ui';

export default function PracticeLoading() {
  return (
    <Container width="wide" className="min-h-screen gap-4 py-6">
      <LoadingSkeleton variant="card" />
      <LoadingSkeleton variant="line" count={3} />
    </Container>
  );
}
