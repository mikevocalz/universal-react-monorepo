'use client';
import { Card, Heading, Text } from '@sos/ui';

export interface AboutCardProps {
  title?: string;
  body?: string;
}

const CANON_TITLE = 'Songs of Solomon';
const CANON_BODY =
  'Founded in 2001 by Bishop Chantel Renee Wright, Songs of Solomon is an ' +
  'inspirational ensemble rooted in Harlem — serving the world community ' +
  'through music, to uplift, inspire, serve, educate and entertain.';

/** Client leaf — used directly (flag-off) or streamed props from the Server Function. */
export function AboutCard({ title = CANON_TITLE, body = CANON_BODY }: AboutCardProps) {
  return (
    <Card className="gap-2">
      <Heading level={2} size="title">{title}</Heading>
      <Text tone="muted">{body}</Text>
    </Card>
  );
}
