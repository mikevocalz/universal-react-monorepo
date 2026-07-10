/**
 * Query-key factory — the single source of truth for events keys (§4).
 * Inline `queryKey:` array literals outside *.keys.ts fail lint.
 */
export const eventsKeys = {
  all: ['events'] as const,
  lists: () => [...eventsKeys.all, 'list'] as const,
  upcoming: () => [...eventsKeys.lists(), 'upcoming'] as const,
  detail: (id: string) => [...eventsKeys.all, 'detail', id] as const,
  tonight: () => [...eventsKeys.all, 'tonight'] as const,
};
