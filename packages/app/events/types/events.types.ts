export interface EventSummary {
  id: string;
  title: string;
  startsAt: string;
  venue?: string;
  dressCode?: string;
  rsvpStatus?: 'going' | 'maybe' | 'declined';
}
