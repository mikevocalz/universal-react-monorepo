export const songsKeys = {
  all: ['songs'] as const,
  list: () => [...songsKeys.all, 'list'] as const,
  detail: (id: string) => [...songsKeys.all, 'detail', id] as const,
};
