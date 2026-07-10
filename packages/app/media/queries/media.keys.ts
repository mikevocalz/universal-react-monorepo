export const mediaKeys = {
  all: ['media'] as const,
  library: () => [...mediaKeys.all, 'library'] as const,
};
