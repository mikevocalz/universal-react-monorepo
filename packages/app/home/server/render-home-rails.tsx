'use server';
/**
 * §4.1 Server Functions for the Home rails — server-side reads (repository /
 * Payload once provisioned), props streamed into the 'use client' leaves.
 * Placeholder content until the CMS/DB exist; the streaming shape is final.
 */
import { DirectorRail } from '../components/DirectorRail';
import { NewThisWeekRail } from '../components/NewThisWeekRail';

export async function renderDirectorRail() {
  const message = {
    authorName: 'Bishop Chantel Renee Wright',
    message: 'Rehearsal focus this week: the Christmas folder, top to bottom. Come warmed up.',
    timestamp: 'This week',
  };
  return <DirectorRail {...message} />;
}

export async function renderNewThisWeekRail() {
  return <NewThisWeekRail />;
}
