'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listDirectory } from '../repository/directory.repository';

export const directoryKeys = {
  all: ['directory'] as const,
  list: () => [...directoryKeys.all, 'list'] as const,
};

export function useDirectory() {
  return useQuery({ queryKey: directoryKeys.list(), queryFn: () => listDirectory(getSupabase()) });
}
