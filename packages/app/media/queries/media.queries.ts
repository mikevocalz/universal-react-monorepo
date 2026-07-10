'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listMedia } from '../repository/media.repository';
import { mediaKeys } from './media.keys';

export function useMediaLibrary() {
  return useQuery({
    queryKey: mediaKeys.library(),
    queryFn: () => listMedia(getSupabase()),
  });
}
