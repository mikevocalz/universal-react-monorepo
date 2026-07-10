'use server';
/**
 * §4.1 Server Function convention: lives in <domain>/server/, fetches through
 * the repository/CMS server-side, and streams PROPS into a 'use client' leaf —
 * client modules cross the boundary by reference, never by execution.
 * Deploys via Expo CLI → EAS Hosting for native builds; never served from the
 * Vercel Next projects.
 *
 * Demo: canon About content (§1.2). PROMPT-16 swaps the literal for a
 * @sos/payload read; the streaming shape stays identical.
 */
import { AboutCard } from '../components/AboutCard';

export async function renderAboutCard() {
  // Repository/Payload read happens HERE, server-side (§4.1).
  const content = {
    title: 'Songs of Solomon',
    body:
      'Founded in 2001 by Bishop Chantel Renee Wright, Songs of Solomon is an ' +
      'inspirational ensemble rooted in Harlem — serving the world community ' +
      'through music, to uplift, inspire, serve, educate and entertain.',
  };
  return <AboutCard title={content.title} body={content.body} />;
}
