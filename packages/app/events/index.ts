// events domain public API — nothing deep-imported from outside (§3.1).
export { useUpcomingEvents, useRsvpEvent, type RsvpInput } from './hooks/use-events';
export { useEventDetail, useTonightsEvent } from './queries/events.queries';
export { eventsKeys } from './queries/events.keys';
export { buildIcs } from './utils/ics';
export type { EventSummary, EventDetail } from './types/events.types';
export { MonthGrid, type MonthGridProps } from './components/MonthGrid';
export { EventDetailView, type EventDetailViewProps } from './components/EventDetailView';
