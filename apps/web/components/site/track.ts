'use client';
/** CTA analytics (§8.1) — dataLayer-shaped; a real sink lands with analytics. */
export function trackCta(cta: 'join' | 'support' | 'open-app' | 'login', source: string) {
  const w = window as { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push({ event: 'cta_click', cta, source, at: Date.now() });
}
