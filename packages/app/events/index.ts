// events domain public API — nothing deep-imported from outside (§3.1).
export { useUpcomingEvents, useRsvpEvent, type RsvpInput } from './hooks/use-events';
export { eventsKeys } from './queries/events.keys';
export type { EventSummary } from './types/events.types';
