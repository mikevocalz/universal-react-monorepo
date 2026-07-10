export interface EventSummary {
  id: string;
  title: string;
  startsAt: string;
  venue?: string;
  dressCode?: string;
  rsvpStatus?: 'going' | 'maybe' | 'declined';
}

export interface EventDetail extends EventSummary {
  endsAt?: string;
  description?: string;
  venueMapUrl?: string;
  arrivalNotes?: string;
  requiredMusic?: string;
  directorNotes?: string;
  eventType: 'performance' | 'rehearsal' | 'service' | 'social' | 'other';
  checkedIn?: boolean;
}
