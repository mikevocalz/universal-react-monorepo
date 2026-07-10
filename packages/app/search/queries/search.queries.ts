'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { globalSearch } from '../repository/search.repository';

export const searchKeys = {
  all: ['search'] as const,
  query: (q: string) => [...searchKeys.all, q] as const,
};

export function useGlobalSearch(q: string) {
  return useQuery({
    queryKey: searchKeys.query(q),
    queryFn: () => globalSearch(getSupabase(), q),
    enabled: q.trim().length >= 2,
    staleTime: 30_000,
  });
}
