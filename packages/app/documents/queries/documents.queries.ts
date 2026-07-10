'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listDocuments } from '../repository/documents.repository';

export const documentsKeys = {
  all: ['documents'] as const,
  list: () => [...documentsKeys.all, 'list'] as const,
};

export function useDocuments() {
  return useQuery({ queryKey: documentsKeys.list(), queryFn: () => listDocuments(getSupabase()) });
}
