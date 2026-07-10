'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listFolders, listFolderItems } from '../repository/resources.repository';
import { resourcesKeys } from './resources.keys';

export function useResourceFolders() {
  return useQuery({ queryKey: resourcesKeys.folders(), queryFn: () => listFolders(getSupabase()) });
}

export function useFolderItems(folderId: string) {
  return useQuery({
    queryKey: resourcesKeys.folderItems(folderId),
    queryFn: () => listFolderItems(getSupabase(), folderId),
    enabled: !!folderId,
    staleTime: 10 * 60_000, // signed URLs re-resolve on refetch (§6 re-validation)
  });
}
