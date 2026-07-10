'use client';

import { ErrorScreen } from '@sos/app';

export default function ErrorPage({ error }: { error: Error }) {
  return <ErrorScreen kind="error" detail={error.message} />;
}
